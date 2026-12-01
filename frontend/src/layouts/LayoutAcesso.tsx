import type { ReactNode } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { alpha, keyframes } from '@mui/material/styles'
import BarChartOutlined from '@mui/icons-material/BarChartOutlined'
import GpsFixedOutlined from '@mui/icons-material/GpsFixedOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { Link, Outlet, useMatch } from 'react-router-dom'
import AlternadorTema from '../components/AlternadorTema'
import FundoYFC from '../components/FundoYFC'
import MarcaYFC from '../components/MarcaYFC'
import SuperficieVidro from '../components/SuperficieVidro'

const entrada = keyframes({
  from: { opacity: 0.6, transform: 'translateY(5px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
})

const destaques = [
  { Icone: BarChartOutlined, texto: 'Controle de gastos' },
  { Icone: GpsFixedOutlined, texto: 'Metas financeiras' },
  { Icone: TrendingUpOutlined, texto: 'Evolução do seu saldo' },
]

export default function LayoutAcesso({ children }: { children?: ReactNode }) {
  const cadastro = Boolean(useMatch('/cadastro'))
  const mostrarNavegacao = children === undefined

  return (
    <Box sx={tema => ({
      position: 'relative',
      isolation: 'isolate',
      minHeight: '100dvh',
      display: 'grid',
      alignItems: 'start',
      color: tema.acesso.texto,
      px: { xs: 2, sm: 4 },
      pt: { xs: 2, md: 'clamp(88px, 17.6vh, 166px)' },
      pb: { xs: 6, md: 10 },
    })}>
      <FundoYFC luz={cadastro ? 'direita' : 'esquerda'} />
      <Box sx={{
        display: 'grid', width: '100%', maxWidth: 1186, mx: 'auto', alignItems: 'start',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.08fr)' },
        gap: { xs: 4, md: 5, lg: 10, xl: '118px' },
      }}>
        <Box component="aside" aria-label="Sobre o YFC" sx={{ order: { xs: 1, md: 0 }, width: '100%', maxWidth: { xs: 555, md: 'none' }, mx: 'auto' }}>
          <Box sx={{ display: { xs: 'none', md: 'block' }, mb: { md: 5, lg: 7 } }}>
            <MarcaYFC variante="institucional" />
          </Box>
          <Typography component="p" sx={{ fontSize: { xs: '1.55rem', md: 'clamp(2.1rem, 3.1vw, 3.2rem)' }, lineHeight: 1.08, fontWeight: 750, letterSpacing: '-0.025em' }}>
            Assuma o controle das suas finanças.
          </Typography>
          <Typography sx={tema => ({ mt: 3, color: tema.acesso.textoSecundario, fontSize: { xs: '1rem', md: 'clamp(1.1rem, 1.45vw, 1.5rem)' }, lineHeight: 1.35 })}>
            Organize gastos, acompanhe seus objetivos e construa uma vida financeira mais saudável.
          </Typography>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: { xs: 3, md: 5 }, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1 }}>
            {destaques.map(({ Icone, texto }) => (
              <Box component="li" key={texto} sx={{ textAlign: 'center', minWidth: 0 }}>
                <Box sx={tema => ({
                  display: 'grid', placeItems: 'center', mx: 'auto', mb: 1,
                  width: { xs: 46, md: 62 }, height: { xs: 46, md: 62 }, borderRadius: '42%',
                  color: tema.acesso.destaque, bgcolor: alpha(tema.acesso.destaque, 0.09),
                })}>
                  <Icone aria-hidden="true" sx={{ fontSize: { xs: 27, md: 38 } }} />
                </Box>
                <Typography sx={{ maxWidth: '11ch', mx: 'auto', fontSize: { xs: '0.875rem', md: '1.1rem' }, lineHeight: 1.3 }}>{texto}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box component="main" sx={{ minWidth: 0, position: 'relative', width: '100%', maxWidth: 555, mx: 'auto' }}>
          <Box component="header" sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2,
            position: { md: 'absolute' }, bottom: { md: '100%' }, insetInline: { md: 0 },
          }}>
            <Box sx={{ display: { xs: 'block', md: 'none' } }}><MarcaYFC variante="compacta" /></Box>
            <Box sx={{ ml: 'auto' }}><AlternadorTema /></Box>
          </Box>
          <SuperficieVidro aparencia="acesso" sx={tema => ({
            color: 'inherit', overflow: 'visible', p: { xs: 2, sm: 3.5 }, overflowWrap: 'anywhere',
            '& .MuiInputAdornment-root .MuiIconButton-root': { minWidth: 44, minHeight: 44 },
            '& .MuiInputLabel-root, & .MuiInputAdornment-positionStart': { color: tema.acesso.textoSecundario },
            '& .MuiInputLabel-root.Mui-error': { color: tema.palette.error.main },
            '& .MuiOutlinedInput-root': {
              color: 'inherit', minHeight: 52, borderRadius: '16px',
              bgcolor: alpha(tema.acesso.texto, 0.045),
              '& fieldset': { borderColor: tema.acesso.borda },
              '&:not(.Mui-error):hover fieldset': { borderColor: tema.acesso.textoSecundario },
              '&.Mui-focused:not(.Mui-error) fieldset': { borderColor: tema.acesso.destaque },
            },
            '& button[type="submit"]': {
              minHeight: 52, borderRadius: '16px', fontSize: '1.05rem',
              background: tema.acesso.botao, color: tema.acesso.textoBotao,
              '&:hover:not(:disabled)': { boxShadow: `0 0 16px ${alpha(tema.acesso.destaque, 0.32)}` },
              '&.MuiButton-loading': { color: 'transparent' },
              '& .MuiButton-loadingIndicator': { color: tema.acesso.textoBotao },
            },
          })}>
            {mostrarNavegacao && (
              <Box component="nav" aria-label="Acesso à conta" sx={tema => ({
                position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', mb: 3.5,
                '&::before': {
                  content: '""', position: 'absolute', inset: '0 50% 0 0', pointerEvents: 'none', borderRadius: '16px',
                  bgcolor: alpha(tema.acesso.destaque, 0.085), borderBottom: `2px solid ${tema.acesso.destaque}`,
                  boxShadow: `0 5px 14px -7px ${tema.acesso.destaque}`,
                  transform: cadastro ? 'translateX(100%)' : 'translateX(0)',
                  transition: 'transform 230ms ease-in-out',
                },
                '@media (prefers-reduced-motion: reduce)': { '&::before': { transition: 'none' } },
                '& a': { minHeight: 50, fontSize: '1rem', color: tema.acesso.textoSecundario, borderRadius: '16px' },
                '& a[aria-current="page"]': { color: tema.acesso.destaque, fontWeight: 750 },
              })}>
                <Button component={Link} to="/acesso" aria-current={!cadastro ? 'page' : undefined}>Entrar</Button>
                <Button component={Link} to="/cadastro" aria-current={cadastro ? 'page' : undefined}>Cadastrar</Button>
              </Box>
            )}
            <Box key={mostrarNavegacao ? String(cadastro) : undefined} sx={{
              px: { xs: 0, sm: 2 },
              '@media (prefers-reduced-motion: no-preference)': { animation: mostrarNavegacao ? `${entrada} 230ms ease-out` : undefined },
            }}>
              {children ?? <Outlet />}
            </Box>
          </SuperficieVidro>
        </Box>
      </Box>
    </Box>
  )
}
