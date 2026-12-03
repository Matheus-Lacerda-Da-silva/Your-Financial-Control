import { useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Alert, Box, Button, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { alpha, darken } from '@mui/material/styles'
import Add from '@mui/icons-material/Add'
import ArrowDownward from '@mui/icons-material/ArrowDownward'
import ArrowUpward from '@mui/icons-material/ArrowUpward'
import EditOutlined from '@mui/icons-material/EditOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import SeletorTipoLancamento from '../components/SeletorTipoLancamento'
import SuperficieVidro from '../components/SuperficieVidro'
import type { Categoria } from '../types/categoria'
import type { TransacaoRegistrada } from '../types/transacao'
import { contarVinculosCategoria } from '../utils/categorias'
import type { OperacaoCategoria } from '../services/categoriasApi'

const grupos = [
  { tipo: 'receita', titulo: 'Receitas', cor: 'success', Icone: ArrowUpward },
  { tipo: 'despesa', titulo: 'Despesas', cor: 'error', Icone: ArrowDownward },
] as const

type Props = {
  categorias: Categoria[]
  transacoes: TransacaoRegistrada[]
  vinculosProntos: boolean
  avisoTransacoes: ReactNode
  erroCarga: string | null
  carregando: boolean
  pronta: boolean
  gravando: boolean
  onRecarregar: () => void
  onGravar: (operacao: OperacaoCategoria) => Promise<string | null | undefined>
}

export default function Categorias({ categorias, transacoes, vinculosProntos, avisoTransacoes, erroCarga, carregando, pronta, gravando, onRecarregar, onGravar }: Props) {
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState<Categoria['tipo']>('receita')
  const [emEdicao, setEmEdicao] = useState<Categoria | null>(null)
  const [paraExcluir, setParaExcluir] = useState<Categoria | null>(null)
  const [nomeEdicao, setNomeEdicao] = useState('')
  const [tipoEdicao, setTipoEdicao] = useState<Categoria['tipo']>('receita')
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null)
  const tituloLista = useRef<HTMLHeadingElement>(null)
  const acionadorRemovido = useRef(false)
  const erroAtual = aviso?.erro ? aviso.texto : null
  const bloqueada = !pronta || gravando
  const vinculosEdicao = emEdicao ? contarVinculosCategoria(emEdicao.id, transacoes) : 0
  const vinculosExclusao = paraExcluir ? contarVinculosCategoria(paraExcluir.id, transacoes) : 0

  const limparAvisos = () => setAviso(null)
  const restaurarFocoLista = () => {
    if (!acionadorRemovido.current) return
    acionadorRemovido.current = false
    window.requestAnimationFrame(() => tituloLista.current?.focus())
  }
  const cadastrar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (bloqueada) return
    limparAvisos()
    const mensagem = await onGravar({ metodo: 'POST', campos: { nome, tipo } })
    if (mensagem === undefined) return
    if (mensagem) { setAviso({ texto: mensagem, erro: true }); return }
    setNome('')
    setTipo('receita')
    setAviso({ texto: 'Categoria cadastrada com sucesso!', erro: false })
  }
  const salvarEdicao = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (!emEdicao || bloqueada) return
    const campos = {
      ...(nomeEdicao !== emEdicao.nome && { nome: nomeEdicao }),
      ...(tipoEdicao !== emEdicao.tipo && { tipo: tipoEdicao }),
    }
    if (!Object.keys(campos).length) {
      setEmEdicao(null)
      limparAvisos()
      return
    }
    limparAvisos()
    const mensagem = await onGravar({ metodo: 'PATCH', id: emEdicao.id, campos })
    if (mensagem === undefined) return
    if (mensagem) { setAviso({ texto: mensagem, erro: true }); return }
    acionadorRemovido.current = tipoEdicao !== emEdicao.tipo
    setEmEdicao(null)
    setAviso({ texto: 'Categoria atualizada com sucesso!', erro: false })
  }
  const excluir = async () => {
    if (!paraExcluir || bloqueada) return
    limparAvisos()
    const mensagem = await onGravar({ metodo: 'DELETE', id: paraExcluir.id })
    if (mensagem === undefined) return
    if (mensagem) { setAviso({ texto: mensagem, erro: true }); return }
    acionadorRemovido.current = true
    setParaExcluir(null)
    setAviso({ texto: 'Categoria excluída com sucesso!', erro: false })
  }

  const avisoCarga = erroCarga
    ? <Alert severity="error" action={<Button color="inherit" disabled={gravando || carregando} onClick={onRecarregar}>Tentar novamente</Button>}>{erroCarga}</Alert>
    : carregando && <Alert severity="info" role="status">Carregando categorias…</Alert>

  return <Stack spacing={{ xs: 2, lg: 2.5 }} sx={{ minWidth: 0 }}>
    <Box>
      <Typography variant="overline" color="primary.main">ORGANIZAÇÃO</Typography>
      <Typography variant="h4" component="h1">Categorias</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>Organize suas receitas e despesas para identificar cada movimentação.</Typography>
    </Box>
    {!emEdicao && !paraExcluir && avisoCarga}
    {gravando && !emEdicao && !paraExcluir && <Alert severity="info" role="status">Salvando categoria…</Alert>}
    {!emEdicao && !paraExcluir && (erroAtual || aviso) && <Alert severity={erroAtual ? 'error' : 'success'} role={erroAtual ? 'alert' : 'status'} onClose={limparAvisos}>{erroAtual ?? aviso?.texto}</Alert>}
    <SuperficieVidro aparencia="painel" component="section" aria-labelledby="nova-categoria">
      <CardContent>
        <Typography variant="h6" component="h2" id="nova-categoria" sx={{ mb: 2 }}>Nova categoria</Typography>
        <Box component="form" noValidate aria-labelledby="nova-categoria" onSubmit={cadastrar} sx={tema => ({
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) auto' },
          gap: 2,
          '& .MuiInputLabel-root:not(.Mui-error):not(.Mui-disabled)': { color: tema.acesso.textoSecundario },
          '& .MuiOutlinedInput-root': {
            minHeight: 52, borderRadius: '16px', bgcolor: alpha(tema.acesso.texto, 0.045),
            '&:not(.Mui-error):not(.Mui-disabled) fieldset': { borderColor: tema.acesso.textoSecundario },
            '&:not(.Mui-error):not(.Mui-disabled):hover fieldset': { borderColor: tema.acesso.texto },
            '&.Mui-focused:not(.Mui-error) fieldset': { borderColor: tema.acesso.destaque },
            '@media (prefers-reduced-motion: reduce)': { '& fieldset': { transition: 'none' } },
          },
        })}>
          <SeletorTipoLancamento value={tipo} onChange={setTipo} rotuloAcessivel="Tipo de categoria" desabilitado={gravando} />
          <TextField label="Nome da categoria" value={nome} onChange={e => setNome(e.target.value)} disabled={gravando} required fullWidth />
          <Button variant="contained" type="submit" startIcon={<Add />} disabled={bloqueada} sx={tema => ({
            minHeight: 52, alignSelf: 'stretch',
            '&:not(:disabled)': { background: tema.acesso.botao, color: tema.acesso.textoBotao },
            '&:hover:not(:disabled)': { boxShadow: `0 3px 12px ${alpha(tema.acesso.destaque, 0.35)}` },
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          })}>Cadastrar categoria</Button>
        </Box>
      </CardContent>
    </SuperficieVidro>
    <Box component="section" aria-labelledby="lista-categorias">
      <Typography variant="h6" component="h2" id="lista-categorias" ref={tituloLista} tabIndex={-1} sx={{ mb: 2, '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 3 } }}>Categorias cadastradas</Typography>
      {pronta && categorias.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Cadastre uma categoria no formulário acima. Depois, selecione-a ao registrar uma receita ou despesa.
        </Typography>
      )}
      <Box sx={{ display: 'grid', gap: { xs: 2, lg: 2.5 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } }}>
        {grupos.map(({ tipo: tipoGrupo, titulo, cor, Icone }) => {
          const itens = categorias.filter(c => c.tipo === tipoGrupo)
          const catalogoVisivel = pronta || categorias.length > 0
          const tituloId = `grupo-categorias-${tipoGrupo}`
          return (
            <SuperficieVidro aparencia="painel" key={tipoGrupo} component="section" aria-labelledby={tituloId} sx={tema => ({
              borderColor: alpha(tema.palette[cor].main, 0.48),
            })}>
              <CardContent>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25, mb: 1 }}>
                  <Box sx={tema => ({
                    display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: '12px',
                    bgcolor: alpha(tema.palette[cor].main, 0.12), color: tema.palette[cor].main,
                  })}><Icone aria-hidden="true" /></Box>
                  <Typography variant="h6" component="h3" id={tituloId} sx={{ flex: 1 }}>{titulo}</Typography>
                  {catalogoVisivel && <Chip size="small" label={itens.length} aria-label={`${itens.length} ${itens.length === 1 ? 'categoria cadastrada' : 'categorias cadastradas'}`} sx={tema => ({
                    minWidth: 32, fontWeight: 750,
                    bgcolor: alpha(tema.palette[cor].main, 0.10),
                    color: tema.palette.mode === 'light' ? darken(tema.palette[cor].main, 0.18) : tema.palette[cor].main,
                  })} />}
                </Stack>
                {itens.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ py: 1.5 }}>
                    {catalogoVisivel ? 'Nenhuma categoria deste tipo.' : carregando ? 'Carregando categorias…' : 'Catálogo indisponível no momento.'}
                  </Typography>
                ) : (
                  <Box component="ul" aria-labelledby={tituloId} sx={{ listStyle: 'none', m: 0, p: 0, '& > li + li': { borderTop: 1, borderColor: 'divider' } }}>
                    {itens.map(c => {
                      const quantidade = contarVinculosCategoria(c.id, transacoes)
                      const descricaoAcao = `${c.nome} (${c.tipo === 'receita' ? 'Receita' : 'Despesa'})`
                      return (
                        <Box component="li" key={c.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1, minWidth: 0 }}>
                          <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                            <Typography component="h4" sx={{ fontWeight: 700 }}>{c.nome}</Typography>
                            <Typography variant="body2" color="text.secondary">{vinculosProntos
                              ? `${quantidade} ${quantidade === 1 ? 'transação vinculada' : 'transações vinculadas'}`
                              : 'Vínculos pendentes'}</Typography>
                          </Box>
                          <Stack direction="row" sx={tema => ({
                            gap: 0.5, flexShrink: 0,
                            '& .MuiIconButton-root': {
                              width: 44, height: 44, borderRadius: '12px', border: '1px solid', borderColor: tema.glass.borda,
                              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                            },
                          })}>
                            <IconButton color="primary" disabled={bloqueada} aria-label={`Editar categoria: ${descricaoAcao}`} onClick={() => { limparAvisos(); setNomeEdicao(c.nome); setTipoEdicao(c.tipo); setEmEdicao(c) }}><EditOutlined /></IconButton>
                            <IconButton color="error" disabled={bloqueada || !vinculosProntos} aria-label={`Excluir categoria: ${descricaoAcao}`} onClick={() => { limparAvisos(); setParaExcluir(c) }}><DeleteOutlined /></IconButton>
                          </Stack>
                        </Box>
                      )
                    })}
                  </Box>
                )}
              </CardContent>
            </SuperficieVidro>
          )
        })}
      </Box>
    </Box>
    <Typography variant="body2" color="text.secondary">Categorias confirmadas ficam salvas na sua conta. As transações são temporárias.</Typography>

    <Dialog open={emEdicao !== null} onClose={() => { if (!gravando) { setEmEdicao(null); limparAvisos() } }} fullWidth maxWidth="sm" aria-labelledby="titulo-edicao-categoria" slotProps={{ transition: { onExited: restaurarFocoLista } }}>
      <DialogTitle id="titulo-edicao-categoria">Editar categoria</DialogTitle>
      {erroAtual && <Alert severity="error" sx={{ mx: 3, mb: 2, flexShrink: 0 }}>{erroAtual}</Alert>}
      <Box component="form" noValidate onSubmit={salvarEdicao} sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <DialogContent>
          {avisoCarga}
          <Stack spacing={2.5} sx={{ pt: 1, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}>
            <TextField autoFocus label="Nome" value={nomeEdicao} onChange={e => setNomeEdicao(e.target.value)} disabled={gravando} required fullWidth />
            <TextField select label="Tipo" value={tipoEdicao} onChange={e => setTipoEdicao(e.target.value as Categoria['tipo'])} disabled={gravando || !vinculosProntos || vinculosEdicao > 0} helperText={vinculosEdicao ? 'O tipo não pode ser alterado enquanto houver transações vinculadas.' : 'Receita ou Despesa.'} fullWidth>
              <MenuItem value="receita">Receita</MenuItem><MenuItem value="despesa">Despesa</MenuItem>
            </TextField>
            <Typography variant="body2" color="text.secondary">Ao renomear, o novo nome também aparecerá nas transações vinculadas.</Typography>
          </Stack>
        </DialogContent>
        <DialogActions><Button disabled={gravando} onClick={() => { setEmEdicao(null); limparAvisos() }}>Cancelar</Button><Button disabled={bloqueada} variant="contained" type="submit">{gravando ? 'Salvando…' : 'Salvar'}</Button></DialogActions>
      </Box>
    </Dialog>
    <Dialog open={paraExcluir !== null} onClose={() => { if (!gravando) { setParaExcluir(null); limparAvisos() } }} fullWidth maxWidth="sm" aria-labelledby="titulo-exclusao-categoria" aria-describedby="descricao-exclusao-categoria" slotProps={{ transition: { onExited: restaurarFocoLista } }}>
      <DialogTitle id="titulo-exclusao-categoria">Excluir categoria</DialogTitle>
      {erroAtual && <Alert severity="error" sx={{ mx: 3, mb: 2 }}>{erroAtual}</Alert>}
      <DialogContent>
      {avisoCarga}
      {avisoTransacoes}
        <DialogContentText id="descricao-exclusao-categoria" sx={{ overflowWrap: 'anywhere' }}>
          {vinculosExclusao > 0 ? `A categoria “${paraExcluir?.nome}” possui ${vinculosExclusao} transação(ões) vinculada(s). Reclassifique esses lançamentos em Transações antes de excluir a categoria.` : `Deseja excluir a categoria “${paraExcluir?.nome}”? Essa ação não pode ser desfeita.`}
        </DialogContentText>
      </DialogContent>
        <DialogActions><Button autoFocus disabled={gravando} onClick={() => { setParaExcluir(null); limparAvisos() }}>Cancelar</Button><Button color="error" disabled={bloqueada || !vinculosProntos || vinculosExclusao > 0} onClick={excluir}>{gravando ? 'Excluindo…' : 'Excluir'}</Button></DialogActions>
    </Dialog>
  </Stack>
}
