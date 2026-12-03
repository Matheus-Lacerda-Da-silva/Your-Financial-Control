import { useLayoutEffect, useReducer, useRef, useState } from 'react'
import { aplicarAcaoMetas, criarEstadoMetas } from '../utils/estadoMetas'
import { criarApiMetas, ErroMetasApi } from '../services/metasApi'
import type { ExecutarMeta } from '../services/metasApi'

export function useMetasPersistidas(token: string, sessao: string, confirmada: boolean) {
  const [estado, setEstado] = useState(criarEstadoMetas)
  const [temDados, setTemDados] = useState(false)
  const [revisao, recarregar] = useReducer((valor: number) => valor + 1, 0)
  const chave = `${sessao}:${revisao}`
  const [carga, setCarga] = useState<{ chave: string; falhou: boolean }>()
  const pendente = useRef<AbortController | null>(null)
  const [gravando, setGravando] = useState(false)
  const falhou = carga?.chave === chave && carga.falhou
  const pronta = confirmada && carga?.chave === chave && !falhou
  const url = import.meta.env.VITE_API_URL

  useLayoutEffect(() => {
    if (!confirmada) return
    const controle = new AbortController()
    void criarApiMetas(url, token, controle.signal).listar().then(dados => {
      if (controle.signal.aborted) return
      setEstado(dados)
      setTemDados(true)
      setCarga({ chave, falhou: false })
    }).catch(() => {
      if (!controle.signal.aborted) setCarga({ chave, falhou: true })
    })
    return () => controle.abort()
  }, [chave, confirmada, token, url])

  useLayoutEffect(() => () => pendente.current?.abort(), [])

  const executar: ExecutarMeta = async acao => {
    if (acao.tipo === 'limpar' || acao.tipo === 'limparErro') {
      setEstado(anterior => ({ ...anterior, erro: null }))
      return null
    }
    if (!pronta || pendente.current) return 'Aguarde a atualização das metas.'
    try {
      aplicarAcaoMetas(estado, acao)
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : 'Operação inválida.'
      if (acao.tipo === 'excluir') setEstado(anterior => ({ ...anterior, erro: mensagem }))
      return mensagem
    }

    const controle = new AbortController()
    pendente.current = controle
    setGravando(true)
    try {
      await criarApiMetas(url, token, controle.signal).gravar(acao)
      if (!controle.signal.aborted) recarregar()
      return null
    } catch (erro) {
      if (controle.signal.aborted) return null
      const recusada = erro instanceof ErroMetasApi && erro.status < 500
      const mensagem = recusada ? erro.message : 'Não foi possível confirmar a operação. Confira a lista antes de tentar novamente.'
      if (!recusada || erro.status === 404 || erro.status === 409) recarregar()
      if (acao.tipo === 'excluir') setEstado(anterior => ({ ...anterior, erro: mensagem }))
      return mensagem
    } finally {
      if (!controle.signal.aborted) {
        pendente.current = null
        setGravando(false)
      }
    }
  }

  return { estado, temDados, executar, gravando, pronta, falhou, recarregar }
}
