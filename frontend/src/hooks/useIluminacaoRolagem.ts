import { useEffect, useRef } from 'react'

export default function useIluminacaoRolagem() {
  const layout = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const elemento = layout.current
    const rolagem = document.scrollingElement
    if (!elemento || !rolagem) return

    const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)')
    let alcance = 0
    let medir = true
    let quadro: number | undefined

    const atualizar = () => {
      quadro = undefined
      if (medir) {
        alcance = Math.max(0, rolagem.scrollHeight - rolagem.clientHeight)
        medir = false
      }
      const progresso = alcance > 0 && !movimentoReduzido.matches
        ? Math.min(1, Math.max(0, rolagem.scrollTop / alcance))
        : 0
      elemento.style.setProperty('--yfc-posicao-halo', `${-42 + 84 * progresso}%`)
    }
    const agendar = () => {
      quadro ??= window.requestAnimationFrame(atualizar)
    }
    const redimensionar = () => {
      medir = true
      agendar()
    }
    const observador = new ResizeObserver(redimensionar)
    observador.observe(elemento)
    window.addEventListener('resize', redimensionar)
    window.addEventListener('scroll', agendar, { passive: true })
    movimentoReduzido.addEventListener('change', agendar)
    atualizar()

    return () => {
      observador.disconnect()
      window.removeEventListener('resize', redimensionar)
      window.removeEventListener('scroll', agendar)
      movimentoReduzido.removeEventListener('change', agendar)
      if (quadro !== undefined) window.cancelAnimationFrame(quadro)
    }
  }, [])

  return layout
}
