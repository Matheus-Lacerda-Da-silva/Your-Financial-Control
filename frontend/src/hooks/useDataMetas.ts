import { useEffect, useState } from 'react'
import { dataLocalAtual } from '../utils/formatadores'
import { dataCivilMetas } from '../utils/datasMetas'

export default function useDataMetas(fusoMeta = true) {
  const obterData = fusoMeta ? dataCivilMetas : dataLocalAtual
  const [hoje, setHoje] = useState(obterData)
  useEffect(() => {
    let temporizador: ReturnType<typeof setTimeout>
    const atualizar = () => {
      setHoje(obterData())
      clearTimeout(temporizador)
      const agora = new Date()
      const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1)
      temporizador = setTimeout(atualizar, fusoMeta ? 60_000 : amanha.getTime() - agora.getTime() + 100)
    }
    atualizar()
    window.addEventListener('focus', atualizar)
    document.addEventListener('visibilitychange', atualizar)
    return () => { clearTimeout(temporizador); window.removeEventListener('focus', atualizar); document.removeEventListener('visibilitychange', atualizar) }
  }, [fusoMeta, obterData])
  return hoje
}

