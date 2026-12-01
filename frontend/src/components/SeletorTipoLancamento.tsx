import { FormControl, FormControlLabel, Radio, RadioGroup, Stack } from '@mui/material'
import { alpha, darken } from '@mui/material/styles'
import ArrowDownward from '@mui/icons-material/ArrowDownward'
import ArrowUpward from '@mui/icons-material/ArrowUpward'
import type { TransacaoRegistrada } from '../types/transacao'

const tiposTransacao = [
  { valor: 'receita', rotulo: 'Receita', cor: 'success', Icone: ArrowUpward },
  { valor: 'despesa', rotulo: 'Despesa', cor: 'error', Icone: ArrowDownward },
] as const

type Tipo = TransacaoRegistrada['tipo']

type Props = {
  value: Tipo
  onChange: (tipo: Tipo) => void
  rotuloAcessivel: string
  desabilitado?: boolean
}

export default function SeletorTipoLancamento({ value, onChange, rotuloAcessivel, desabilitado = false }: Props) {
  return (
    <FormControl sx={{ gridColumn: '1 / -1', minWidth: 0 }}>
      <RadioGroup
        aria-label={rotuloAcessivel}
        value={value}
        onChange={(_, valor) => onChange(valor === 'despesa' ? 'despesa' : 'receita')}
        sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: { xs: 1, sm: 2 } }}
      >
        {tiposTransacao.map(({ valor, rotulo, cor, Icone }) => (
          <FormControlLabel
            key={valor}
            disabled={desabilitado}
            value={valor}
            control={<Radio disableRipple sx={{ position: 'absolute', inset: 0, p: 0, opacity: 0 }} />}
            label={<Stack component="span" direction="row" spacing={0.75} sx={{ alignItems: 'center' }}><Icone aria-hidden="true" />{rotulo}</Stack>}
            sx={tema => ({
              position: 'relative', m: 0, px: 0.5, minHeight: 48, justifyContent: 'center',
              border: '1px solid', borderColor: tema.palette[cor].main, borderRadius: '14px',
              color: tema.palette.mode === 'light' ? darken(tema.palette[cor].main, 0.10) : tema.palette[cor].main,
              '&:hover': { bgcolor: alpha(tema.palette[cor].main, 0.09) },
              '&:has(input:checked)': {
                bgcolor: tema.palette[cor].main,
                color: tema.palette.mode === 'dark' ? tema.acesso.opaca : tema.acesso.textoBotao,
                '& .MuiFormControlLabel-label': { fontWeight: 750 },
              },
              '&.Mui-disabled': { opacity: 0.55, pointerEvents: 'none' },
              '&:has(input:focus-visible)': { outline: `3px solid ${tema.acesso.destaque}`, outlineOffset: 3 },
              '@media (prefers-reduced-motion: no-preference)': { transition: 'background-color 160ms ease, color 160ms ease' },
            })}
          />
        ))}
      </RadioGroup>
    </FormControl>
  )
}
