import { Hono } from 'hono'
import type { Context } from 'hono'
import { autenticar } from './autenticacao.ts'
import type { AmbienteApi } from './autenticacao.ts'
import { criarClienteSupabase } from './supabase.ts'

type Contexto = Context<AmbienteApi>
type Linha = {
  id: string
  descricao: string
  tipo: 'receita' | 'despesa'
  categoria_id: string
  valor_centavos: number
  data: string
}
const colunas = 'id,descricao,tipo,categoria_id,valor_centavos,data'
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

function apresentar(linha: Linha) {
  const { categoria_id, valor_centavos, ...campos } = linha
  return { ...campos, categoriaId: categoria_id, valorCentavos: valor_centavos }
}

function invalida(c: Contexto) {
  return c.json({ erro: { codigo: 'TRANSACAO_INVALIDA', mensagem: 'Confira os dados da transação.' } }, 400)
}

function ausente(c: Contexto) {
  return c.json({ erro: { codigo: 'TRANSACAO_NAO_ENCONTRADA', mensagem: 'Transação não encontrada.' } }, 404)
}

function erroDados(c: Contexto, codigo: string, status: number) {
  if (codigo === '23503') {
    return c.json({ erro: { codigo: 'VINCULO_INVALIDO', mensagem: 'Selecione uma categoria compatível.' } }, 409)
  }
  if (codigo === 'PT409') {
    return c.json({ erro: { codigo: 'LIMITE_FINANCEIRO', mensagem: 'O total de receitas ou despesas excede o limite suportado.' } }, 409)
  }
  if (codigo === '23514') return invalida(c)
  if (status === 401) {
    c.header('WWW-Authenticate', 'Bearer')
    return c.json({ erro: { codigo: 'NAO_AUTENTICADO', mensagem: 'Autenticação necessária ou inválida.' } }, 401)
  }
  return c.json({ erro: { codigo: 'TRANSACOES_INDISPONIVEIS', mensagem: 'Não foi possível consultar o serviço de transações.' } }, 502)
}

async function lerCampos(c: Contexto, parcial: boolean): Promise<Partial<Omit<Linha, 'id'>> | null> {
  let corpo: unknown
  try {
    corpo = JSON.parse(await c.req.text(), (chave, valor, contexto?: { source?: string }) => {
      // Um número fracionário próximo ao limite pode virar inteiro durante o parse.
      if (chave === 'valorCentavos' && !/^-?\d+$/.test(contexto?.source ?? '')) {
        throw new Error('Centavos devem ser um inteiro JSON.')
      }
      return valor
    })
  } catch {
    return null
  }
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return null
  const chaves = Object.keys(corpo)
  const permitidas = ['descricao', 'tipo', 'categoriaId', 'valorCentavos', 'data']
  if (!chaves.length || (!parcial && chaves.length !== permitidas.length)
    || chaves.some(chave => !permitidas.includes(chave))) return null

  const campos: Partial<Omit<Linha, 'id'>> = {}
  if ('descricao' in corpo) {
    if (typeof corpo.descricao !== 'string' || !corpo.descricao.trim() || corpo.descricao.includes('\0')) return null
    campos.descricao = corpo.descricao
  }
  if ('tipo' in corpo) {
    if (corpo.tipo !== 'receita' && corpo.tipo !== 'despesa') return null
    campos.tipo = corpo.tipo
  }
  if ('categoriaId' in corpo) {
    if (typeof corpo.categoriaId !== 'string' || !uuid.test(corpo.categoriaId)) return null
    campos.categoria_id = corpo.categoriaId
  }
  if ('valorCentavos' in corpo) {
    if (typeof corpo.valorCentavos !== 'number' || !Number.isSafeInteger(corpo.valorCentavos) || !corpo.valorCentavos) return null
    if (campos.tipo && (campos.tipo === 'receita') !== (corpo.valorCentavos > 0)) return null
    campos.valor_centavos = corpo.valorCentavos
  }
  if ('data' in corpo) {
    if (typeof corpo.data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(corpo.data) || corpo.data.startsWith('0000')) return null
    const data = new Date(corpo.data)
    if (!Number.isFinite(data.getTime()) || data.toISOString().slice(0, 10) !== corpo.data) return null
    campos.data = corpo.data
  }
  return campos
}

export function criarRotasTransacoes(buscar?: typeof fetch) {
  const rotas = new Hono<AmbienteApi>()
  const tabela = (c: Contexto) => criarClienteSupabase(c.env, buscar, c.get('token'))
    .schema('yfc_privado').from('transacoes')

  rotas.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store')
    await next()
  }, autenticar(buscar))

  rotas.get('/', async c => {
    const transacoes: ReturnType<typeof apresentar>[] = []
    let cursor: string | undefined
    while (true) {
      const consulta = tabela(c).select(`${colunas},ordem_cadastro::text`)
        .order('ordem_cadastro', { ascending: false }).limit(100)
      const { data, error, status } = await (cursor === undefined ? consulta : consulta.lt('ordem_cadastro', cursor))
      if (error) return erroDados(c, error.code, status)
      if (!data.length) return c.json({ transacoes })
      for (const { ordem_cadastro, ...linha } of data) {
        transacoes.push(apresentar(linha))
        cursor = ordem_cadastro
      }
    }
  })

  rotas.post('/', async c => {
    const campos = await lerCampos(c, false)
    if (!campos) return invalida(c)
    const { data, error, status } = await tabela(c).insert(campos).select(colunas).single()
    if (error) return erroDados(c, error.code, status)
    return c.json(apresentar(data), 201)
  })

  rotas.patch('/:id', async c => {
    const id = c.req.param('id')
    const campos = await lerCampos(c, true)
    if (!uuid.test(id) || !campos) return invalida(c)
    const { data, error, status } = await tabela(c).update(campos).eq('id', id).select(colunas).maybeSingle()
    if (error) return erroDados(c, error.code, status)
    return data ? c.json(apresentar(data)) : ausente(c)
  })

  rotas.delete('/:id', async c => {
    const id = c.req.param('id')
    if (!uuid.test(id)) return invalida(c)
    const { data, error, status } = await tabela(c).delete().eq('id', id).select('id').maybeSingle()
    if (error) return erroDados(c, error.code, status)
    return data ? c.body(null, 204) : ausente(c)
  })

  return rotas
}
