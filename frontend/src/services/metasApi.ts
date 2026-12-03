import type { Aporte, EstadoMetas, Meta } from '../types/meta.ts'
import type { AcaoMetas } from '../utils/estadoMetas.ts'
import { resumirMeta, validarIdMeta, validarMeta } from '../utils/metas.ts'
import { dataCivilMetas, validarDataCivil } from '../utils/datasMetas.ts'
import { validarCentavos } from '../utils/dinheiro.ts'
import { criarUrlApi } from './identidadeApi.ts'

export type GravacaoMeta = Exclude<AcaoMetas, { tipo: 'limpar' | 'limparErro' }>
export type ExecutarMeta = (acao: AcaoMetas) => Promise<string | null>

export class ErroMetasApi extends Error {
  readonly status: number

  constructor(mensagem: string, status: number) {
    super(mensagem)
    this.status = status
  }
}

export function criarApiMetas(urlApi: string, token: string, sessao: AbortSignal, buscar: typeof fetch = fetch) {
  async function requisitar(caminho = '', method = 'GET', campos?: object): Promise<unknown> {
    const resposta = await buscar(criarUrlApi(urlApi, '/api/v1/metas' + caminho), {
      method,
      headers: { Authorization: 'Bearer ' + token, ...(campos && { 'Content-Type': 'application/json' }) },
      body: campos && JSON.stringify(campos),
      redirect: 'error',
      signal: AbortSignal.any([sessao, AbortSignal.timeout(10_000)]),
    })
    if (!resposta.ok) {
      const corpo = await resposta.json().catch(() => null)
      throw new ErroMetasApi(typeof corpo?.erro?.mensagem === 'string' ? corpo.erro.mensagem : 'Não foi possível concluir a operação.', resposta.status)
    }
    const esperado = method === 'POST' ? 201 : method === 'DELETE' ? 204 : 200
    if (resposta.status !== esperado) throw new Error('A API retornou uma resposta inesperada.')
    return resposta.status === 204 ? null : resposta.json()
  }

  return {
    async listar(): Promise<EstadoMetas> {
      const corpo = await requisitar()
      if (!corpo || typeof corpo !== 'object' || !('metas' in corpo) || !('aportes' in corpo)
        || !Array.isArray(corpo.metas) || !Array.isArray(corpo.aportes)) {
        throw new Error('A API retornou uma lista de metas inválida.')
      }
      const metas: Meta[] = corpo.metas
      const aportes: Aporte[] = corpo.aportes
      const porMeta = new Map(metas.map(m => [m.id, m]))
      if (porMeta.size !== metas.length || new Set(aportes.map(a => a.id)).size !== aportes.length) {
        throw new Error('A API retornou vínculos inválidos.')
      }
      const hoje = dataCivilMetas()
      const historicos = new Map<string, Aporte[]>()
      for (const aporte of aportes) {
        const meta = porMeta.get(aporte.metaId)
        validarIdMeta(aporte.id)
        validarDataCivil(aporte.data)
        validarCentavos(aporte.valorCentavos)
        if (!meta || aporte.valorCentavos <= 0 || aporte.data < meta.dataInicio
          || aporte.data > meta.dataLimite || aporte.data > hoje) throw new Error('Aporte fora dos limites da meta.')
        const historico = historicos.get(meta.id)
        if (historico) historico.push(aporte)
        else historicos.set(meta.id, [aporte])
      }
      for (const meta of metas) {
        validarMeta(meta, meta.dataLimite)
        resumirMeta(meta, historicos.get(meta.id) ?? [], hoje)
      }
      return { metas, aportes, erro: null }
    },
    async gravar(acao: GravacaoMeta) {
      switch (acao.tipo) {
        case 'criar': {
          const { nome, valorObjetivoCentavos, valorInicialCentavos, dataInicio, dataLimite } = acao.meta
          await requisitar('', 'POST', { nome, valorObjetivoCentavos, valorInicialCentavos, dataInicio, dataLimite })
          break
        }
        case 'editar': {
          const { id, nome, valorObjetivoCentavos, dataLimite } = acao.meta
          await requisitar('/' + encodeURIComponent(id), 'PATCH', { nome, valorObjetivoCentavos, dataLimite })
          break
        }
        case 'excluir':
          await requisitar('/' + encodeURIComponent(acao.id), 'DELETE')
          break
        case 'aportar': {
          const { metaId, data, valorCentavos } = acao.aporte
          await requisitar('/' + encodeURIComponent(metaId) + '/aportes', 'POST', { data, valorCentavos })
          break
        }
        case 'excluirAporte':
          await requisitar('/' + encodeURIComponent(acao.metaId) + '/aportes/' + encodeURIComponent(acao.id), 'DELETE')
          break
      }
    },
  }
}
