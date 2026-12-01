import { Box, Chip, IconButton, Stack, Typography } from '@mui/material'
import { alpha, darken } from '@mui/material/styles'
import ArrowDownward from '@mui/icons-material/ArrowDownward'
import ArrowUpward from '@mui/icons-material/ArrowUpward'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import type { Transacao } from '../types/transacao'
import { formatarData, formatarMoeda } from '../utils/formatadores'

type Props = {
  transacao: Transacao
  onEditar: () => void
  onExcluir: () => void
}

export default function TransacaoCard({ transacao, onEditar, onExcluir }: Props) {
  const receita = transacao.tipo === 'receita'
  const cor = receita ? 'success' : 'error'
  const IconeTipo = receita ? ArrowUpward : ArrowDownward

  return (
    <Box component="li" sx={{
      display: 'grid', alignItems: 'center', minWidth: 0, py: 1.5, gap: { xs: 1, md: 2 },
      gridTemplateColumns: { xs: 'auto minmax(0, 1fr) auto', md: 'auto minmax(0, 1fr) minmax(0, 1fr) auto' },
      gridTemplateAreas: { xs: '"icone texto texto" "valor valor acoes"', md: '"icone texto valor acoes"' },
    }}>
      <Box sx={tema => ({
        gridArea: 'icone', display: 'grid', placeItems: 'center',
        width: 40, height: 40, borderRadius: '50%',
        color: tema.palette[cor].main, bgcolor: alpha(tema.palette[cor].main, 0.12),
      })}>
        <IconeTipo aria-hidden="true" />
      </Box>
      <Box sx={{ gridArea: 'texto', minWidth: 0 }}>
        <Typography sx={{ overflowWrap: 'anywhere', fontWeight: 700 }}>{transacao.descricao}</Typography>
        <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 1, rowGap: 0.5, mt: 0.5 }}>
          <Chip size="small" variant="outlined" color={cor} label={receita ? 'Receita' : 'Despesa'} />
          <Typography variant="body2" color="text.secondary" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            {transacao.categoria} · <Box component="time" dateTime={transacao.data}>{formatarData(transacao.data)}</Box>
          </Typography>
        </Stack>
      </Box>
      <Typography sx={tema => ({
        gridArea: 'valor', minWidth: 0, overflowWrap: 'anywhere', textAlign: { md: 'right' },
        color: tema.palette.mode === 'light' ? darken(tema.palette[cor].main, 0.10) : tema.palette[cor].main,
        fontWeight: 750, fontVariantNumeric: 'tabular-nums', fontSize: { xs: '1rem', sm: '1.125rem' },
      })}>
        {transacao.valorCentavos > 0 ? '+ ' : ''}{formatarMoeda(transacao.valorCentavos)}
      </Typography>
      <Stack direction="row" sx={tema => ({
        gridArea: 'acoes', gap: 0.5, '& .MuiIconButton-root': {
          width: 44, height: 44, borderRadius: '12px', border: '1px solid', borderColor: tema.glass.borda,
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
      })}>
        <IconButton aria-label={`Editar transação: ${transacao.descricao}`} color="primary" onClick={onEditar}>
          <EditOutlined />
        </IconButton>
        <IconButton aria-label={`Excluir transação: ${transacao.descricao}`} color="error" onClick={onExcluir}>
          <DeleteOutlined />
        </IconButton>
      </Stack>
    </Box>
  )
}
