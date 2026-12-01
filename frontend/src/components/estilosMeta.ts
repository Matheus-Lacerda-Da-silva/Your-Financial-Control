import { alpha } from '@mui/material/styles'
import type { Theme } from '@mui/material/styles'

export const superficieDialogoMeta = (tema: Theme) => ({
  border: `1px solid ${tema.acesso.borda}`,
  backgroundColor: tema.acesso.opaca,
  colorScheme: tema.palette.mode,
  backgroundImage: `linear-gradient(145deg, ${alpha(tema.acesso.destaque, 0.08)}, transparent 65%)`,
  boxShadow: tema.glass.sombra,
})

export const camposMeta = (tema: Theme) => ({
  '& .MuiInputLabel-root:not(.Mui-error):not(.Mui-disabled)': { color: tema.acesso.textoSecundario },
  '& .MuiOutlinedInput-root': {
    minHeight: 52,
    borderRadius: '14px',
    bgcolor: alpha(tema.acesso.texto, 0.045),
    '&:not(.Mui-error):not(.Mui-disabled) fieldset': { borderColor: tema.acesso.textoSecundario },
    '&.Mui-focused:not(.Mui-error) fieldset': { borderColor: tema.acesso.destaque },
    '@media (prefers-reduced-motion: reduce)': { '& fieldset': { transition: 'none' } },
  },
  '& input[type="date"]': { colorScheme: tema.palette.mode },
})

export const acaoMeta = (tema: Theme) => ({
  minHeight: 44,
  '&:not(:disabled)': { background: tema.acesso.botao, color: tema.acesso.textoBotao },
  '&:hover:not(:disabled)': { boxShadow: `0 3px 12px ${alpha(tema.acesso.destaque, 0.35)}` },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
})

export const acaoIconeMeta = (tema: Theme) => ({
  width: 44, height: 44, borderRadius: '12px', border: `1px solid ${tema.glass.borda}`,
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
})
