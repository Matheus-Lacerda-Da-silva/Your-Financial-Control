import type { TransacaoRegistrada } from '../types/transacao.ts'
import { calcularResumo } from '../utils/transacoes.ts'
import { criarUrlApi } from './identidadeApi.ts'

type Campos = Omit<TransacaoRegistrada, 'id'>
export type OperacaoTransacaoApi =
  | { metodo: 'POST'; campos: Campos }
  | { metodo: 'PATCH'; id: string; campos: Partial<Campos> }
  | { metodo: 'DELETE'; id: string }

export class ErroTransacoesApi extends Error {
  readonly status: number

  constructor(mensagem: string, status: number) {
    super(mensagem)
    this.status = status
  }
}

function ehTransacao(dado: unknown): dado is TransacaoRegistrada {
  return Boolean(dado && typeof dado === 'object'
    && 'id' in dado && typeof dado.id === 'string'
    && 'descricao' in dado && typeof dado.descricao === 'string'
    && 'tipo' in dado && (dado.tipo === 'receita' || dado.tipo === 'despesa')
    && 'categoriaId' in dado && typeof dado.categoriaId === 'string'
    && 'valorCentavos' in dado && typeof dado.valorCentavos === 'number'
    && Number.isSafeInteger(dado.valorCentavos) && dado.valorCentavos !== 0
    && (dado.tipo === 'receita') === (dado.valorCentavos > 0)
    && 'data' in dado && typeof dado.data === 'string')
}

export function criarApiTransacoes(urlApi: string, token: string, sessao: AbortSignal, buscar: typeof fetch = fetch) {
  async function requisitar(operacao?: OperacaoTransacaoApi) {
    const caminho = '/api/v1/transacoes' + (operacao && 'id' in operacao ? '/' + encodeURIComponent(operacao.id) : '')
    const campos = operacao && 'campos' in operacao ? operacao.campos : undefined
    const resposta = await buscar(criarUrlApi(urlApi, caminho), {
      method: operacao?.metodo ?? 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        ...(campos && { 'Content-Type': 'application/json' }),
      },
      body: campos && JSON.stringify(campos),
      redirect: 'error',
      signal: AbortSignal.any([sessao, AbortSignal.timeout(10_000)]),
    })
    const statusEsperado = operacao?.metodo === 'POST' ? 201 : operacao?.metodo === 'DELETE' ? 204 : 200
    if (!resposta.ok) {
      const corpo = await resposta.json().catch(() => null)
      throw new ErroTransacoesApi(
        typeof corpo?.erro?.mensagem === 'string' ? corpo.erro.mensagem : 'Não foi possível concluir a operação.',
        resposta.status,
      )
    }
    if (resposta.status !== statusEsperado) throw new Error('A API retornou uma resposta inesperada.')
    return resposta.status === 204 ? null : resposta.json()
  }

  return {
    async listar(): Promise<TransacaoRegistrada[]> {
      const corpo = await requisitar()
      if (!Array.isArray(corpo?.transacoes) || !corpo.transacoes.every(ehTransacao)
        || new Set(corpo.transacoes.map((t: TransacaoRegistrada) => t.id)).size !== corpo.transacoes.length) {
        throw new Error('A API retornou uma lista de transações inválida.')
      }
      calcularResumo(corpo.transacoes)
      return corpo.transacoes
    },
    async gravar(operacao: OperacaoTransacaoApi) {
      const corpo = await requisitar(operacao)
      if (operacao.metodo === 'DELETE' ? corpo !== null : !ehTransacao(corpo)
        || (operacao.metodo === 'PATCH' && corpo.id !== operacao.id)) {
        throw new Error('A API retornou uma transação inválida.')
      }
    },
  }
}
