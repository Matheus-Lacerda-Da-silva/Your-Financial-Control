import { Box, Button, CardContent, Chip, IconButton, Stack, Typography } from '@mui/material'
import { alpha, darken } from '@mui/material/styles'
import FlagOutlined from '@mui/icons-material/FlagOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import SavingsOutlined from '@mui/icons-material/SavingsOutlined'
import ProgressoMeta from './ProgressoMeta'
import SuperficieVidro from './SuperficieVidro'
import { acaoIconeMeta, acaoMeta } from './estilosMeta'
import type { Aporte, Meta } from '../types/meta'
import { recomendacaoMeta, resumirMeta } from '../utils/metas'
import { formatarData, formatarMoeda } from '../utils/formatadores'

const coresSituacao = {
  Planejada: 'info',
  'Em andamento': 'primary',
  Concluída: 'success',
  'Prazo encerrado': 'warning',
} as const

export default function CartaoMeta({ meta, aportes, hoje, onDetalhes, onEditar, onExcluir }: {
  meta: Meta; aportes: Aporte[]; hoje: string
  onDetalhes: () => void; onEditar: () => void; onExcluir: () => void
}) {
  const resumo = resumirMeta(meta, aportes, hoje)
  const recomendacao = resumo.situacao === 'Concluída' ? 'Objetivo alcançado!'
    : resumo.situacao === 'Prazo encerrado' ? 'Prorrogue o prazo para gerar um novo roteiro.'
    : recomendacaoMeta(resumo.atualizado)

  return (
    <SuperficieVidro aparencia="painel" component="article" sx={{ display: 'flex' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%', minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1.25 }}>
          <Box sx={tema => ({
            width: 42, height: 42, flexShrink: 0, borderRadius: '12px', display: 'grid', placeItems: 'center',
            color: tema.acesso.destaque, bgcolor: alpha(tema.acesso.destaque, 0.14),
          })}><FlagOutlined aria-hidden="true" /></Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography component="h2" variant="h6" sx={{ overflowWrap: 'anywhere', mb: 0.5 }}>{meta.nome}</Typography>
            <Chip size="small" label={resumo.situacao} color={coresSituacao[resumo.situacao]}
              variant={resumo.situacao === 'Concluída' ? 'filled' : 'outlined'}
              sx={tema => ({
                '&.MuiChip-outlined': {
                  color: tema.palette.mode === 'light' ? darken(tema.palette[coresSituacao[resumo.situacao]].main, 0.30) : undefined,
                },
              })} />
          </Box>
        </Stack>
        <ProgressoMeta nome={meta.nome} acumulado={resumo.acumulado} objetivo={meta.valorObjetivoCentavos} percentual={resumo.percentual} />
        <Box component="dl" sx={{
          m: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5,
          '& dt': { color: 'text.secondary', typography: 'body2' },
          '& dd': { m: 0, fontWeight: 700, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' },
        }}>
          <Box><dt>Restante</dt><dd>{formatarMoeda(resumo.restante)}</dd></Box>
          <Box><dt>Prazo final</dt><dd>{formatarData(meta.dataLimite)}</dd></Box>
        </Box>
        <Typography variant="body2" color="text.secondary">Início em {formatarData(meta.dataInicio)}</Typography>
        <Stack direction="row" sx={tema => ({
          alignItems: 'center', gap: 1.25, p: 1.5, borderRadius: '12px', bgcolor: alpha(tema.acesso.destaque, 0.11),
        })}>
          <SavingsOutlined aria-hidden="true" sx={tema => ({ color: tema.acesso.destaque })} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2">Para guardar agora</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{recomendacao}</Typography>
          </Box>
        </Stack>
        <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="contained" onClick={onDetalhes} aria-label={`Ver detalhes e aportes: ${meta.nome}`} sx={acaoMeta}>Detalhes e aportes</Button>
          <Stack direction="row" spacing={0.5}>
            <IconButton color="primary" onClick={onEditar} aria-label={`Editar meta: ${meta.nome}`} sx={acaoIconeMeta}><EditOutlined /></IconButton>
            <IconButton color="error" onClick={onExcluir} aria-label={`Excluir meta: ${meta.nome}`} sx={acaoIconeMeta}><DeleteOutlined /></IconButton>
          </Stack>
        </Box>
      </CardContent>
    </SuperficieVidro>
  )
}
