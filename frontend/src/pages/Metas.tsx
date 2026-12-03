import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Alert, Box, Button, CardContent, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, Typography } from '@mui/material'
import FlagOutlined from '@mui/icons-material/FlagOutlined'
import type { EstadoMetas } from '../types/meta'
import type { ExecutarMeta } from '../services/metasApi'
import useDataMetas from '../hooks/useDataMetas'
import SuperficieVidro from '../components/SuperficieVidro'
import CartaoMeta from '../components/CartaoMeta'
import FormularioMeta from '../components/FormularioMeta'
import DetalhesMeta from '../components/DetalhesMeta'
import { acaoMeta, superficieDialogoMeta } from '../components/estilosMeta'

export default function Metas({ estado, onExecutar, bloqueada, gravando, temDados, avisoCarga }: {
  estado: EstadoMetas; onExecutar: ExecutarMeta; bloqueada: boolean; gravando: boolean; temDados: boolean; avisoCarga: ReactNode
}) {
  const hoje = useDataMetas()
  const [formulario, setFormulario] = useState<string | null>(null)
  const [detalhesId, setDetalhesId] = useState<string | null>(null)
  const [excluirId, setExcluirId] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const exclusaoConfirmada = useRef(false)
  const editar = estado.metas.find(m => m.id === formulario) ?? null
  const detalhes = estado.metas.find(m => m.id === detalhesId)
  const excluir = estado.metas.find(m => m.id === excluirId)
  const limparErro = () => onExecutar({ tipo: 'limparErro' })
  return <Stack spacing={{ xs: 2, lg: 2.5 }} sx={{ minWidth: 0 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
      <Box><Typography component="h1" variant="h4" ref={titulo} tabIndex={-1} sx={{ '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main' } }}>Metas</Typography><Typography color="text.secondary" sx={{ mt: 1 }}>Transforme seus objetivos em um plano mensal e acompanhe cada aporte.</Typography></Box>
      <Button variant="contained" disabled={bloqueada} startIcon={<FlagOutlined />} sx={acaoMeta} onClick={() => { limparErro(); setFormulario('nova') }}>Nova meta</Button>
    </Box>
    {aviso && <Alert severity="success" role="status" onClose={() => setAviso(null)}>{aviso}</Alert>}
    {estado.erro && !excluir && <Alert severity="error" onClose={limparErro}>{estado.erro}</Alert>}
    {avisoCarga}
    {temDados && (estado.metas.length === 0 ? <SuperficieVidro aparencia="painel"><CardContent><Box sx={{ textAlign: 'center', py: 5, maxWidth: 440, mx: 'auto' }}><FlagOutlined aria-hidden="true" sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} /><Typography component="h2" variant="h6">Qual é o seu próximo objetivo?</Typography><Typography color="text.secondary" sx={{ mt: 1 }}>Crie sua primeira meta pelo botão Nova meta. Defina o valor, o prazo e o que já tem guardado.</Typography></Box></CardContent></SuperficieVidro> : <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
        {estado.metas.map(meta => <CartaoMeta key={meta.id} meta={meta} aportes={estado.aportes} hoje={hoje} onDetalhes={() => { limparErro(); setDetalhesId(meta.id) }} onEditar={() => { limparErro(); setFormulario(meta.id) }} onExcluir={() => { limparErro(); setExcluirId(meta.id) }} />)}
      </Box>)}
    <Typography variant="body2" color="text.secondary">Aportes não alteram o saldo nem as transações.</Typography>
    {(formulario === 'nova' || editar) && <FormularioMeta key={formulario} meta={editar} hoje={hoje} bloqueada={bloqueada} gravando={gravando} onExecutar={onExecutar} onFechar={() => setFormulario(null)} />}
    {detalhes && <DetalhesMeta key={detalhes.id} meta={detalhes} aportes={estado.aportes} hoje={hoje} bloqueada={bloqueada} gravando={gravando} onExecutar={onExecutar} onFechar={() => setDetalhesId(null)} />}
    <Dialog open={!!excluir} onClose={() => { if (!gravando) setExcluirId(null) }} aria-labelledby="titulo-excluir-meta" aria-describedby="descricao-excluir-meta" slotProps={{ paper: { sx: superficieDialogoMeta }, transition: { onExited: () => {
      if (!exclusaoConfirmada.current) return
      exclusaoConfirmada.current = false
      window.requestAnimationFrame(() => titulo.current?.focus())
    } } }}>
      <DialogTitle id="titulo-excluir-meta">Excluir meta</DialogTitle>
      {estado.erro && <Alert severity="error" sx={{ mx: 3 }}>{estado.erro}</Alert>}
      <DialogContent><DialogContentText id="descricao-excluir-meta" sx={{ overflowWrap: 'anywhere' }}>Excluir “{excluir?.nome}” e seus {estado.aportes.filter(a => a.metaId === excluirId).length} aportes? Esta ação não pode ser desfeita e não altera transações.</DialogContentText></DialogContent>
      <DialogActions><Button autoFocus disabled={gravando} onClick={() => setExcluirId(null)}>Cancelar</Button><Button color="error" disabled={bloqueada} onClick={async () => {
        if (!excluir) return
        const erro = await onExecutar({ tipo: 'excluir', id: excluir.id })
        if (!erro) { exclusaoConfirmada.current = true; setExcluirId(null); setAviso('Meta e seus aportes excluídos.') }
      }}>Excluir meta</Button></DialogActions>
    </Dialog>
  </Stack>
}
