import { alpha, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import { AccountBalanceWalletOutlined, CategoryOutlined, DashboardOutlined } from '@mui/icons-material'
import { NavLink } from 'react-router-dom'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import FlagOutlined from '@mui/icons-material/FlagOutlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'
import AlternadorTema from './AlternadorTema'
import MarcaYFC from './MarcaYFC'
import SuperficieVidro from './SuperficieVidro'

const itens = [
  { caminho: '/', nome: 'Visão geral', icone: DashboardOutlined },
  { caminho: '/transacoes', nome: 'Transações', icone: AccountBalanceWalletOutlined },
  { caminho: '/categorias', nome: 'Categorias', icone: CategoryOutlined },
  { caminho: '/metas', nome: 'Metas', icone: FlagOutlined },
]

type Props = {
  aberta: boolean
  onFechar: () => void
  onSair: () => void
  saindo: boolean
}

const margem = 20
const largura = 248

export default function Sidebar({ aberta, onFechar, onSair, saindo }: Props) {
  const navegacao = <List component="nav" aria-label="Navegação principal" disablePadding sx={{ display: 'grid', gap: 0.5 }}>
      {itens.map(({ caminho, nome, icone: Icone }) => <ListItemButton key={caminho} component={NavLink} to={caminho} end={caminho === '/'} onClick={onFechar} sx={tema => ({
        borderRadius: '14px', minWidth: 44, minHeight: 48, borderLeft: '2px solid transparent', px: 1.5,
        transition: 'background-color 180ms ease, color 180ms ease',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        '&:hover': { bgcolor: 'action.hover' },
        '&.active': {
          bgcolor: alpha(tema.acesso.destaque, 0.10), color: 'text.primary', borderLeftColor: tema.acesso.destaque,
          boxShadow: `inset 0 0 0 1px ${alpha(tema.acesso.destaque, 0.22)}, 0 5px 14px -9px ${tema.acesso.destaque}`,
          '& .MuiListItemText-primary': { fontWeight: 700 },
          '& .MuiListItemIcon-root': { color: tema.acesso.destaque },
          '&:hover': { bgcolor: alpha(tema.acesso.destaque, 0.16) },
        },
        '&:focus-visible, &.Mui-focusVisible': { outline: `3px solid ${tema.palette.primary.main}`, outlineOffset: 2 },
      })}>
        <ListItemIcon sx={{ minWidth: 36 }}><Icone aria-hidden="true" sx={{ fontSize: 24 }} /></ListItemIcon><ListItemText primary={nome} />
      </ListItemButton>)}
    </List>

  const acoes = <Box sx={{ mt: 'auto', pt: 2, display: 'grid', gap: 0.5, '& > button': { justifyContent: 'flex-start', px: 1.5, minHeight: 44 } }}>
    <Divider sx={{ mb: 0.5 }} />
    <AlternadorTema mostrarRotulo />
    <Button type="button" onClick={() => { onFechar(); onSair() }} loading={saindo} startIcon={<LogoutOutlined />}>Sair</Button>
  </Box>

  return <>
    <Drawer variant="permanent" sx={{
      display: { xs: 'none', md: 'block' }, width: largura + margem, flexShrink: 0,
      '& .MuiDrawer-paper': {
        top: margem, bottom: margem, left: margem, height: 'auto', width: largura,
        overflow: 'visible', bgcolor: 'transparent', backgroundImage: 'none', border: 0,
      },
    }}>
      <SuperficieVidro aparencia="painel" sx={{ p: 2, display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
        <Box sx={{ px: 1, pt: 0.5, pb: 2.5 }}><MarcaYFC variante="completa" /></Box>
        <Divider sx={{ mb: 1.5 }} />
        {navegacao}
        {acoes}
      </SuperficieVidro>
    </Drawer>
    <Drawer variant="temporary" open={aberta} onClose={onFechar} slotProps={{ paper: { id: 'menu-movel', role: 'dialog', 'aria-modal': true, 'aria-label': 'Menu de navegação' } }} sx={tema => ({ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: 280, maxWidth: '85vw', bgcolor: tema.glass.opaca, backgroundImage: 'none' } })}>
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', flex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
          <MarcaYFC variante="completa" />
          <IconButton aria-label="Fechar menu de navegação" onClick={onFechar} sx={{ width: 44, height: 44, flexShrink: 0 }}><CloseOutlined /></IconButton>
        </Box>
        {navegacao}
        {acoes}
      </Box>
    </Drawer>
  </>
}
