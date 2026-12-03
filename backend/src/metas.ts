import { Hono } from 'hono'
import type { Context } from 'hono'
import { autenticar } from './autenticacao.ts'
import type { AmbienteApi } from './autenticacao.ts'
import { criarClienteSupabase } from './supabase.ts'

type Contexto = Context<AmbienteApi>
type MetaDb = { id: string; nome: string; objetivo_centavos: number; reserva_centavos: number; data_inicio: string; data_limite: string }
type AporteDb = { id: string; meta_id: string; valor_centavos: number; data: string }
const colunasMeta = 'id,nome,objetivo_centavos,reserva_centavos,data_inicio,data_limite'
const colunasAporte = 'id,meta_id,valor_centavos,data'
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const tabela = (c: Contexto, buscar: typeof fetch | undefined) =>
  criarClienteSupabase(c.env, buscar, c.get('token')).schema('yfc_privado')

function metaPublica(m: MetaDb) {
  return { id: m.id, nome: m.nome, valorObjetivoCentavos: m.objetivo_centavos,
    valorInicialCentavos: m.reserva_centavos, dataInicio: m.data_inicio, dataLimite: m.data_limite }
}

function aportePublico(a: AporteDb) {
  return { id: a.id, metaId: a.meta_id, valorCentavos: a.valor_centavos, data: a.data }
}

function invalido(c: Contexto) {
  return c.json({ erro: { codigo: 'META_INVALIDA', mensagem: 'Confira os dados da meta ou do aporte.' } }, 400)
}

function ausente(c: Contexto) {
  return c.json({ erro: { codigo: 'REGISTRO_NAO_ENCONTRADO', mensagem: 'Meta ou aporte não encontrado.' } }, 404)
}

function erroDados(c: Contexto, codigo: string, status: number) {
  if (codigo === '23503') return ausente(c)
  if (codigo === '23514' || codigo === '22007' || codigo === '22008') return invalido(c)
  if (codigo === 'PT409') return c.json({ erro: { codigo: 'CONFLITO_META', mensagem: 'Confira o objetivo, o prazo e o valor restante da meta.' } }, 409)
  if (status === 401) {
    c.header('WWW-Authenticate', 'Bearer')
    return c.json({ erro: { codigo: 'NAO_AUTENTICADO', mensagem: 'Autenticação necessária ou inválida.' } }, 401)
  }
  return c.json({ erro: { codigo: 'METAS_INDISPONIVEIS', mensagem: 'Não foi possível concluir a operação de metas.' } }, 502)
}

async function lerObjeto(c: Contexto): Promise<Record<string, unknown> | null> {
  try {
    const corpo: unknown = JSON.parse(await c.req.text(), (_chave, valor, contexto?: { source?: string }) => {
      if (typeof valor === 'number' && !/^-?\d+$/.test(contexto?.source ?? '')) throw new Error('Use centavos inteiros.')
      return valor
    })
    return corpo && typeof corpo === 'object' && !Array.isArray(corpo) ? corpo as Record<string, unknown> : null
  } catch {
    return null
  }
}

function centavos(valor: unknown, minimo: number): valor is number {
  return typeof valor === 'number' && Number.isSafeInteger(valor) && valor >= minimo
}

function dataCivil(valor: unknown): valor is string {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor) || valor.startsWith('0000')) return false
  const data = new Date(valor)
  return Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === valor
}

async function camposMeta(c: Contexto, parcial: boolean) {
  const corpo = await lerObjeto(c)
  const permitidas = ['nome', 'valorObjetivoCentavos', 'dataLimite', ...(!parcial ? ['valorInicialCentavos', 'dataInicio'] : [])]
  if (!corpo) return null
  const chaves = Object.keys(corpo)
  if (!chaves.length || (!parcial && chaves.length !== permitidas.length)
    || chaves.some(campo => !permitidas.includes(campo))) return null
  const campos: Partial<MetaDb> = {}
  if ('nome' in corpo) {
    if (typeof corpo.nome !== 'string' || !corpo.nome.trim() || corpo.nome.includes('\0')) return null
    campos.nome = corpo.nome.normalize('NFC').trim().replace(/\s+/gu, ' ')
  }
  if ('valorObjetivoCentavos' in corpo) {
    if (!centavos(corpo.valorObjetivoCentavos, 1)) return null
    campos.objetivo_centavos = corpo.valorObjetivoCentavos
  }
  if ('valorInicialCentavos' in corpo) {
    if (!centavos(corpo.valorInicialCentavos, 0)) return null
    campos.reserva_centavos = corpo.valorInicialCentavos
  }
  if ('dataInicio' in corpo) {
    if (!dataCivil(corpo.dataInicio)) return null
    campos.data_inicio = corpo.dataInicio
  }
  if ('dataLimite' in corpo) {
    if (!dataCivil(corpo.dataLimite)) return null
    campos.data_limite = corpo.dataLimite
  }
  return campos
}

async function listar<T>(db: ReturnType<typeof tabela>, entidade: 'metas' | 'aportes', colunas: string, metaId?: string) {
  const registros: T[] = []
  let cursor: string | undefined
  while (true) {
    let consulta = db.from(entidade).select(colunas + ',ordem_cadastro::text').order('ordem_cadastro').limit(100)
    if (metaId) consulta = consulta.eq('meta_id', metaId)
    if (cursor !== undefined) consulta = consulta.gt('ordem_cadastro', cursor)
    const { data, error, status } = await consulta.overrideTypes<Array<T & { ordem_cadastro: string }>, { merge: false }>()
    if (error) return { error, status } as const
    if (!data.length) return { registros } as const
    for (const item of data) {
      registros.push(item)
      cursor = item.ordem_cadastro
    }
  }
}

export function criarRotasMetas(buscar?: typeof fetch) {
  const rotas = new Hono<AmbienteApi>()
  const db = (c: Contexto) => tabela(c, buscar)
  rotas.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store')
    await next()
  }, autenticar(buscar))

  rotas.get('/', async c => {
    const supabase = db(c)
    const [metas, aportes] = await Promise.all([
      listar<MetaDb>(supabase, 'metas', colunasMeta),
      listar<AporteDb>(supabase, 'aportes', colunasAporte),
    ])
    if (metas.error) return erroDados(c, metas.error.code, metas.status)
    if (aportes.error) return erroDados(c, aportes.error.code, aportes.status)
    const ids = new Set(metas.registros.map(m => m.id))
    return c.json({ metas: metas.registros.map(metaPublica), aportes: aportes.registros.filter(a => ids.has(a.meta_id)).map(aportePublico) })
  })

  rotas.post('/', async c => {
    const campos = await camposMeta(c, false)
    if (!campos) return invalido(c)
    const { data, error, status } = await db(c).from('metas').insert(campos).select(colunasMeta).single()
    return error ? erroDados(c, error.code, status) : c.json(metaPublica(data), 201)
  })

  rotas.patch('/:id', async c => {
    const id = c.req.param('id')
    const campos = await camposMeta(c, true)
    if (!campos || !uuid.test(id)) return invalido(c)
    const { data, error, status } = await db(c).from('metas').update(campos).eq('id', id).select(colunasMeta).maybeSingle()
    if (error) return erroDados(c, error.code, status)
    return data ? c.json(metaPublica(data)) : ausente(c)
  })

  rotas.delete('/:id', async c => {
    const id = c.req.param('id')
    if (!uuid.test(id)) return invalido(c)
    const { data, error, status } = await db(c).from('metas').delete().eq('id', id).select('id').maybeSingle()
    if (error) return erroDados(c, error.code, status)
    return data ? c.body(null, 204) : ausente(c)
  })

  rotas.get('/:id/aportes', async c => {
    const id = c.req.param('id')
    if (!uuid.test(id)) return invalido(c)
    const supabase = db(c)
    const meta = await supabase.from('metas').select('id').eq('id', id).maybeSingle()
    if (meta.error) return erroDados(c, meta.error.code, meta.status)
    if (!meta.data) return ausente(c)
    const resultado = await listar<AporteDb>(supabase, 'aportes', colunasAporte, id)
    return resultado.error ? erroDados(c, resultado.error.code, resultado.status)
      : c.json({ aportes: resultado.registros.map(aportePublico) })
  })

  rotas.post('/:id/aportes', async c => {
    const id = c.req.param('id')
    const corpo = await lerObjeto(c)
    if (!uuid.test(id) || !corpo || Object.keys(corpo).length !== 2
      || !centavos(corpo.valorCentavos, 1) || !dataCivil(corpo.data)) return invalido(c)
    const { data, error, status } = await db(c).from('aportes')
      .insert({ meta_id: id, valor_centavos: corpo.valorCentavos, data: corpo.data }).select(colunasAporte).single()
    return error ? erroDados(c, error.code, status) : c.json(aportePublico(data), 201)
  })

  rotas.delete('/:id/aportes/:aporteId', async c => {
    const { id, aporteId } = c.req.param()
    if (!uuid.test(id) || !uuid.test(aporteId)) return invalido(c)
    const { data, error, status } = await db(c).from('aportes').delete().eq('id', aporteId).eq('meta_id', id).select('id').maybeSingle()
    if (error) return erroDados(c, error.code, status)
    return data ? c.body(null, 204) : ausente(c)
  })

  return rotas
}
