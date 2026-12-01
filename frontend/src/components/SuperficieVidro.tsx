import { Card } from '@mui/material'
import type { CardProps } from '@mui/material'
import { alpha } from '@mui/material/styles'

// O fallback opaco é a base; o efeito depende de suporte explícito do navegador.
export default function SuperficieVidro({ sx = [], aparencia, ...props }: CardProps & { aparencia?: 'acesso' }) {
  const acesso = aparencia === 'acesso'
  return <Card {...props} sx={[
    tema => ({
      minWidth: 0,
      backgroundColor: acesso ? tema.acesso.opaca : tema.glass.opaca,
      backgroundImage: acesso
        ? `radial-gradient(ellipse at 0 0, ${alpha(tema.acesso.destaque, 0.10)}, transparent 52%), radial-gradient(ellipse at 100% 100%, ${alpha(tema.acesso.destaque, 0.13)}, transparent 45%)`
        : 'none',
      border: `1px solid ${acesso ? tema.acesso.borda : tema.glass.borda}`,
      ...(acesso && {
        borderRadius: { xs: '24px', md: '42px' },
        boxShadow: `inset 1px 1px 0 ${alpha(tema.acesso.destaque, 0.35)}, ${tema.glass.sombra}`,
      }),
      ...(!acesso && { boxShadow: `${tema.glass.luzInterna}, ${tema.glass.sombra}` }),
      '@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))': {
        backgroundColor: acesso ? tema.acesso.superficie : tema.glass.superficie,
        backdropFilter: `blur(${tema.glass.blur})`,
        WebkitBackdropFilter: `blur(${tema.glass.blur})`,
      },
      '& > .MuiCardContent-root': {
        p: { xs: 2, sm: 3 },
        '&:last-child': { pb: { xs: 2, sm: 3 } },
      },
    }),
    ...(Array.isArray(sx) ? sx : [sx]),
  ]} />
}
