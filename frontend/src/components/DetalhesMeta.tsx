import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import ArrowUpward from '@mui/icons-material/ArrowUpward'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import ProgressoMeta from './ProgressoMeta'
import { acaoIconeMeta, acaoMeta, camposMeta, superficieDialogoMeta } from './estilosMeta'
import type { Aporte, Meta } from '../types/meta'
import type { ExecutarMeta } from '../services/metasApi'
import { criarIdMeta, resumirMeta } from '../utils/metas'
import { converterParaCentavos } from '../utils/dinheiro'
import { formatarData, formatarMoeda } from '../utils/formatadores'
import RoteiroMensalMeta from './RoteiroMensalMeta'

export default function DetalhesMeta({ meta, aportes, hoje, onExecutar, onFechar, bloqueada, gravando }: {
  meta: Meta; aportes: Aporte[]; hoje: string; onExecutar: ExecutarMeta; onFechar: () => void; bloqueada: boolean; gravando: boolean
}) {
  const [valor, setValor] = useState('')
  const [data, setData] = useState<string | null>(null)
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null)
  const [excluir, setExcluir] = useState<Aporte | null>(null)
  const [erroExclusao, setErroExclusao] = useState<string | null>(null)
  const tituloHistorico = useRef<HTMLHeadingElement>(null)
  const exclusaoConfirmada = useRef(false)
  const celular = useMediaQuery(useTheme().breakpoints.down('sm'))
  const resumo = resumirMeta(meta, aportes, hoje)
  const historico = aportes.filter(a => a.metaId === meta.id).map((aporte, indice) => ({ aporte, indice }))
    .sort((a, b) => b.aporte.data.localeCompare(a.aporte.data) || b.indice - a.indice)
  const registrar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (bloqueada) return
    try {
      const erro = await onExecutar({ tipo: 'aportar', aporte: { id: criarIdMeta(), metaId: meta.id, valorCentavos: converterParaCentavos(valor), data: data ?? hoje }, hoje })
      if (erro) { setAviso({ texto: erro, erro: true }); return }
      setValor(''); setData(null); setAviso({ texto: 'Aporte registrado. Progresso e planejamento restante atualizados.', erro: false })
    } catch (falha) { setAviso({ texto: falha instanceof Error ? falha.message : 'Aporte inválido.', erro: true }) }
  }
  return <>
    <Dialog open onClose={() => { if (!gravando) onFechar() }} fullWidth fullScreen={celular} maxWidth="md" aria-labelledby="titulo-detalhes-meta" slotProps={{ paper: { sx: superficieDialogoMeta } }}>
      <DialogTitle id="titulo-detalhes-meta" sx={{ overflowWrap: 'anywhere' }}>{meta.nome}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2.5}>
          <Box component="section" aria-labelledby="titulo-progresso-meta">
            <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
              <Typography component="h2" variant="h6" id="titulo-progresso-meta">Progresso da meta</Typography>
              <Typography variant="body2" color="text.secondary">{resumo.situacao}</Typography>
            </Stack>
            <ProgressoMeta nome={meta.nome} acumulado={resumo.acumulado} objetivo={meta.valorObjetivoCentavos} percentual={resumo.percentual} />
            <Box component="dl" sx={{
              mt: 2, mb: 0, p: 1.5, border: 1, borderColor: 'divider', borderRadius: '12px',
              display: 'grid', gap: 1.5,
              gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
              '& dt': { color: 'text.secondary', typography: 'body2' },
              '& dd': { m: 0, fontWeight: 700, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' },
            }}>
              <Box><dt>Objetivo</dt><dd>{formatarMoeda(meta.valorObjetivoCentavos)}</dd></Box>
              <Box><dt>Restante</dt><dd>{formatarMoeda(resumo.restante)}</dd></Box>
              <Box><dt>Reserva inicial</dt><dd>{formatarMoeda(meta.valorInicialCentavos)}</dd></Box>
              <Box><dt>Período</dt><dd>{formatarData(meta.dataInicio)} a {formatarData(meta.dataLimite)}</dd></Box>
            </Box>
          </Box>
          <Box>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>Planejamento mensal</Typography>
            <RoteiroMensalMeta id="referencia-meta" titulo="Planejamento de referência — quanto guardar desde o início" descricao="Distribui o objetivo menos a reserva inicial por todos os meses do período. Não desconta aportes. Reflete as configurações atuais da meta, sem guardar versões anteriores do plano." plano={resumo.referencia} />
            <RoteiroMensalMeta id="restante-meta" titulo="Planejamento restante atualizado — quanto falta guardar agora" descricao={`Distribui somente o valor ainda restante pelos meses disponíveis, incluindo o mês atual quando dentro do prazo. Valores já aportados não são cobrados novamente. Referência: ${formatarData(hoje)}.`} plano={resumo.atualizado} />
          </Box>
          <Box component="form" noValidate onSubmit={registrar} aria-labelledby="titulo-novo-aporte" sx={camposMeta}>
            <Typography id="titulo-novo-aporte" component="h2" variant="h6" sx={{ mb: 2 }}>Registrar aporte</Typography>
            {aviso && <Alert severity={aviso.erro ? 'error' : 'success'} role={aviso.erro ? 'alert' : 'status'} sx={{ mb: 2 }}>{aviso.texto}</Alert>}
            {resumo.restante === 0 && <Typography sx={{ mb: 2 }}>Meta concluída. Para corrigir o acumulado, exclua um aporte no histórico.</Typography>}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(2, minmax(0, 1fr)) auto' }, gap: 2 }}>
              <TextField label="Valor do aporte (R$)" type="number" required value={valor} onChange={e => setValor(e.target.value)} disabled={resumo.restante === 0} slotProps={{ htmlInput: { min: '0.01', step: '0.01' } }} helperText="O aporte não pode ultrapassar o restante." />
              <TextField label="Data do aporte" type="date" required value={data ?? hoje} onChange={e => setData(e.target.value)} disabled={resumo.restante === 0} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: meta.dataInicio, max: hoje < meta.dataLimite ? hoje : meta.dataLimite } }} helperText="Data real, dentro do período e até hoje." />
              <Button type="submit" variant="contained" disabled={bloqueada || resumo.restante === 0} sx={[acaoMeta, { minHeight: 52, alignSelf: 'start', justifySelf: { xs: 'stretch', sm: 'start' } }]}>Registrar aporte</Button>
            </Box>
            {resumo.situacao === 'Prazo encerrado' && <Typography color="text.secondary" sx={{ mt: 2 }}>Você pode registrar um aporte ocorrido até o prazo final. Para aportes posteriores, edite e prorrogue a meta.</Typography>}
          </Box>
          <Box>
            <Typography component="h2" variant="h6" id="historico-aportes" ref={tituloHistorico} tabIndex={-1} sx={{ mb: 2, '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main' } }}>Histórico de aportes</Typography>
            {!historico.length ? <Typography color="text.secondary">Nenhum aporte registrado. A reserva inicial é exibida separadamente.</Typography> : <Box component="ul" aria-labelledby="historico-aportes" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {historico.map(({ aporte }) => <Box component="li" key={aporte.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, py: 1.25, '& + li': { borderTop: 1, borderColor: 'divider' } }}>
                <Stack direction="row" sx={{ flex: '1 1 120px', minWidth: 0, alignItems: 'center', gap: 1.25 }}>
                  <Box sx={tema => ({
                    display: 'grid', placeItems: 'center', width: 36, height: 36, flexShrink: 0, borderRadius: '50%',
                    color: tema.acesso.destaque, bgcolor: alpha(tema.acesso.destaque, 0.14),
                  })}><ArrowUpward fontSize="small" aria-hidden="true" /></Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Aporte realizado</Typography>
                    <Typography component="time" dateTime={aporte.data} variant="body2" color="text.secondary">{formatarData(aporte.data)}</Typography>
                  </Box>
                </Stack>
                <Typography sx={tema => ({
                  color: tema.acesso.destaque, fontWeight: 750, overflowWrap: 'anywhere', minWidth: 0, fontVariantNumeric: 'tabular-nums',
                })}>+ {formatarMoeda(aporte.valorCentavos)}</Typography>
                <IconButton color="error" sx={acaoIconeMeta} aria-label={`Excluir aporte de ${formatarMoeda(aporte.valorCentavos)} em ${formatarData(aporte.data)}`} onClick={() => { setErroExclusao(null); setExcluir(aporte) }}><DeleteOutlined /></IconButton>
              </Box>)}
            </Box>}
          </Box>
          <Alert severity="info">Os aportes são registros independentes: não alteram receitas, despesas, saldo ou histórico de transações. Não há rendimentos, juros ou inflação.</Alert>
        </Stack>
      </DialogContent>
      <DialogActions><Button disabled={gravando} autoFocus onClick={onFechar}>Fechar detalhes</Button></DialogActions>
    </Dialog>
    <Dialog open={excluir !== null} onClose={() => { if (!gravando) setExcluir(null) }} aria-labelledby="titulo-excluir-aporte" aria-describedby="descricao-excluir-aporte" slotProps={{ paper: { sx: superficieDialogoMeta }, transition: { onExited: () => {
      if (!exclusaoConfirmada.current) return
      exclusaoConfirmada.current = false
      window.requestAnimationFrame(() => tituloHistorico.current?.focus())
    } } }}>
      <DialogTitle id="titulo-excluir-aporte">Excluir aporte</DialogTitle>
      {erroExclusao && <Alert severity="error" sx={{ mx: 3 }}>{erroExclusao}</Alert>}
      <DialogContent><DialogContentText id="descricao-excluir-aporte" sx={{ overflowWrap: 'anywhere' }}>Excluir o aporte de {excluir ? formatarMoeda(excluir.valorCentavos) : ''}, registrado em {excluir ? formatarData(excluir.data) : ''}? O acumulado diminuirá e o planejamento restante será recalculado. Esta ação não pode ser desfeita.</DialogContentText></DialogContent>
      <DialogActions><Button autoFocus disabled={gravando} onClick={() => setExcluir(null)}>Cancelar</Button><Button color="error" disabled={bloqueada} onClick={async () => {
        if (!excluir) return
        const erro = await onExecutar({ tipo: 'excluirAporte', id: excluir.id, metaId: meta.id })
        if (erro) { setErroExclusao(erro); return }
        exclusaoConfirmada.current = true
        setExcluir(null); setAviso({ texto: 'Aporte excluído. Progresso e planejamento restante atualizados.', erro: false })
      }}>Excluir aporte</Button></DialogActions>
    </Dialog>
  </>
}
