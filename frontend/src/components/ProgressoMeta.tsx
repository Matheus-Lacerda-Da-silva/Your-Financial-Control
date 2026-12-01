import { Box, LinearProgress, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { formatarMoeda } from '../utils/formatadores'

type Props = {
  nome: string
  acumulado: number
  objetivo: number
  percentual: number
}

export default function ProgressoMeta({ nome, acumulado, objetivo, percentual }: Props) {
  const percentualFormatado = percentual.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, justifyContent: 'space-between', flexWrap: 'wrap', mb: 1.25 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary">Acumulado</Typography>
          <Typography sx={tema => ({ color: tema.acesso.destaque, fontWeight: 750, fontSize: '1.5rem', lineHeight: 1.25, overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' })}>
            {formatarMoeda(acumulado)}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>de {formatarMoeda(objetivo)}</Typography>
        </Box>
        <Typography sx={tema => ({
          px: 1.25, py: 0.5, borderRadius: '999px', fontWeight: 750,
          color: tema.acesso.texto, bgcolor: alpha(tema.acesso.destaque, 0.15),
          fontVariantNumeric: 'tabular-nums',
        })}>{percentualFormatado}%</Typography>
      </Stack>
      <LinearProgress
        variant="determinate" value={percentual}
        aria-label={`Progresso da meta ${nome}`} aria-valuetext={`${percentualFormatado} por cento`}
        sx={tema => ({
          height: 9, borderRadius: 2, bgcolor: alpha(tema.acesso.destaque, 0.17),
          '& .MuiLinearProgress-bar': {
            borderRadius: 2, bgcolor: tema.acesso.destaque, transition: 'transform 260ms ease-out',
          },
          '@media (prefers-reduced-motion: reduce)': { '& .MuiLinearProgress-bar': { transition: 'none' } },
        })}
      />
    </Box>
  )
}
