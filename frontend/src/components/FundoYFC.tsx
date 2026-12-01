import { Box } from '@mui/material'
import ondas from '../assets/branding/fundo-yfc-ondas.webp'

export default function FundoYFC({ luz = 'esquerda', painel = false }: { luz?: 'esquerda' | 'direita'; painel?: boolean }) {
  return (
    <Box aria-hidden="true" sx={tema => ({
      position: painel ? 'fixed' : 'absolute',
      inset: 0,
      zIndex: -1,
      overflow: 'hidden',
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at 100% 0%, ${tema.acesso.grafite}, transparent 58%), ${tema.acesso.base}`,
      '&::before, &::after': { content: '""', position: 'absolute' },
      '&::before': {
        inset: '0 16%',
        background: `radial-gradient(ellipse 56% 58% at 31% 40%, ${tema.acesso.halo}, transparent), radial-gradient(ellipse 36% 54% at 60% 0%, ${tema.acesso.halo}, transparent)`,
        maskImage: 'linear-gradient(90deg, transparent, black 22%, black 79%, transparent)',
        transform: painel ? 'translateX(var(--yfc-posicao-halo, -42%))' : luz === 'direita' ? 'translateX(42%)' : 'translateX(-42%)',
        transition: painel ? 'none' : 'transform 1050ms ease-in-out',
      },
      '&::after': {
        inset: 0,
        backgroundImage: `url("${ondas}")`,
        backgroundSize: { xs: 'auto 75%', md: 'cover' },
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        opacity: tema.palette.mode === 'dark' ? 1 : 0.47,
      },
      '@media (prefers-reduced-motion: reduce)': {
        '&::before': { transition: 'none', ...(painel && { transform: 'translateX(-42%)' }) },
      },
    })} />
  )
}
