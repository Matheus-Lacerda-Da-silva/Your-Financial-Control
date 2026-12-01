import { useState } from 'react'
import type { ReactNode } from 'react'
import { Box, IconButton, useMediaQuery, useTheme } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import FundoYFC from '../components/FundoYFC'
import useIluminacaoRolagem from '../hooks/useIluminacaoRolagem'
import MarcaYFC from '../components/MarcaYFC'

type Props = {
  onSair: () => void
  saindo: boolean
  aviso: ReactNode
  mostrarConteudo: boolean
}

export default function LayoutPrincipal({ onSair, saindo, aviso, mostrarConteudo }: Props) {
  const [menuAberto, setMenuAberto] = useState(false)
  const layout = useIluminacaoRolagem()
  const desktop = useMediaQuery(useTheme().breakpoints.up('md'))
  // Fecha também o estado modal ao atravessar o breakpoint.
  if (desktop && menuAberto) setMenuAberto(false)
  return <Box id="layout-principal" ref={layout} sx={{ display: 'flex', minHeight: '100dvh', position: 'relative', isolation: 'isolate' }}>
    <FundoYFC painel />
    <a className="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>
    <Sidebar aberta={menuAberto} onFechar={() => setMenuAberto(false)} onSair={onSair} saindo={saindo} />
    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
      <Box component="header" sx={tema => ({
        display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1, px: 2, py: 1,
        borderBottom: 1, borderColor: tema.glass.borda, bgcolor: tema.acesso.superficie,
      })}>
        <IconButton aria-label="Abrir menu de navegação" aria-expanded={menuAberto} aria-controls={menuAberto ? 'menu-movel' : undefined} onClick={() => setMenuAberto(true)} sx={{ width: 44, height: 44, flexShrink: 0 }}><MenuIcon /></IconButton>
        <MarcaYFC variante="compacta" />
      </Box>
      <Box component="main" id="conteudo" tabIndex={-1} sx={{ width: '100%', maxWidth: 1600, mx: 'auto', p: { xs: 2, sm: 3, lg: 4 }, pt: { md: '20px' }, pb: 4 }}>
        {aviso}
        {mostrarConteudo && <Outlet />}
      </Box>
    </Box>
  </Box>
}
