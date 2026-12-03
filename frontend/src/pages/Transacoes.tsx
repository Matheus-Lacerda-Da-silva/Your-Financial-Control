import { useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { alpha } from '@mui/material/styles'

import {
  Alert,
  Snackbar,
  Box,
  Button,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import Add from '@mui/icons-material/Add'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import SeletorTipoLancamento from '../components/SeletorTipoLancamento'
import SuperficieVidro from '../components/SuperficieVidro'
import TransacaoCard from '../components/TransacaoCard'
import { dataLocalAtual } from '../utils/formatadores'

import type { TransacaoExibicao, TransacaoRegistrada } from '../types/transacao'
import type { Categoria } from '../types/categoria'
import { converterParaCentavos, centavosParaEntrada } from '../utils/dinheiro'

type TransacaoNova = Omit<TransacaoRegistrada, 'id'>

type TransacoesProps = {
  transacoes: TransacaoExibicao[]
  categorias: Categoria[]
  categoriasProntas: boolean
  erroCategorias: string | null
  temHistorico: boolean
  transacoesProntas: boolean
  gravando: boolean
  avisoTransacoes: ReactNode
  onCadastrarTransacao: (transacao: TransacaoNova) => Promise<string | null | undefined>
  onExcluirTransacao: (id: string) => Promise<string | null | undefined>
  onEditarTransacao: (transacao: TransacaoRegistrada) => Promise<string | null | undefined>
}

function Transacoes({
  transacoes,
  categorias,
  categoriasProntas,
  erroCategorias,
  temHistorico,
  transacoesProntas,
  gravando,
  avisoTransacoes,
  onCadastrarTransacao,
  onExcluirTransacao,
  onEditarTransacao,
}: TransacoesProps) {
  const tituloHistorico = useRef<HTMLHeadingElement>(null)
  const exclusaoConfirmada = useRef(false)
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null)
  const [descricao, setDescricao] = useState('')
  const [tipo, setTipo] = useState<TransacaoRegistrada['tipo']>('receita')
  const [valor, setValor] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [data, setData] = useState(dataLocalAtual)
  const [transacaoParaExcluir, setTransacaoParaExcluir] = useState<TransacaoExibicao | null>(null)
  const [transacaoEmEdicao, setTransacaoEmEdicao] = useState<TransacaoExibicao | null>(null)
  const [descricaoEdicao, setDescricaoEdicao] = useState('')
  const [tipoEdicao, setTipoEdicao] = useState<TransacaoRegistrada['tipo']>('receita')
  const [valorEdicao, setValorEdicao] = useState('')
  const [categoriaIdEdicao, setCategoriaIdEdicao] = useState('')
  const [dataEdicao, setDataEdicao] = useState('')
  const categoriasCadastro = categorias.filter(c => c.tipo === tipo)
  const categoriasEdicao = categorias.filter(c => c.tipo === tipoEdicao)
  const categoriaCadastroValida = categoriasCadastro.some(c => c.id === categoriaId)
  const categoriaEdicaoValida = categoriasEdicao.some(c => c.id === categoriaIdEdicao)
  const avisoCategorias = erroCategorias
    ? 'Categorias indisponíveis. Acesse Categorias para tentar novamente.'
    : 'Aguarde a atualização das categorias.'

  const cadastrarTransacao = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (gravando || !transacoesProntas) return

    let valorCentavos: number
    try {
      valorCentavos = converterParaCentavos(valor)
    } catch (erro) {
      setAviso({ texto: erro instanceof Error ? erro.message : 'Valor inválido.', erro: true })
      return
    }

    if (
      !descricao.trim() ||
      !categoriaCadastroValida ||
      !data ||
      !Number.isFinite(valorCentavos) ||
      valorCentavos <= 0
    ) {
      setAviso({ texto: 'Preencha todos os campos com valores válidos.', erro: true })
      return
    }

    const novaTransacao: TransacaoNova = {
      descricao,
      tipo,
      valorCentavos: tipo === 'despesa' ? -valorCentavos : valorCentavos,
      categoriaId,
      data,
    }

    const erroCadastro = await onCadastrarTransacao(novaTransacao)
    if (erroCadastro === undefined) return
    if (erroCadastro) {
      setAviso({ texto: erroCadastro, erro: true })
      return
    }

    setAviso({ texto: 'Transação cadastrada com sucesso!', erro: false })

    setDescricao('')
    setTipo('receita')
    setValor('')
    setCategoriaId('')
    setData(dataLocalAtual())
  }

  const abrirEdicao = (transacao: TransacaoExibicao) => {
    setAviso(null)
    setTransacaoEmEdicao(transacao)
    setDescricaoEdicao(transacao.descricao)
    setTipoEdicao(transacao.tipo)
    setValorEdicao(centavosParaEntrada(transacao.valorCentavos))
    setCategoriaIdEdicao(transacao.categoriaId)
    setDataEdicao(transacao.data)
  }

  const abrirExclusao = (transacao: TransacaoExibicao) => {
    exclusaoConfirmada.current = false
    setAviso(null)
    setTransacaoParaExcluir(transacao)
  }

  const salvarEdicao = async () => {
    if (gravando || !transacoesProntas) return
    if (!transacaoEmEdicao) {
      return
    }

    let valorCentavos: number
    try {
      valorCentavos = converterParaCentavos(valorEdicao)
    } catch (erro) {
      setAviso({ texto: erro instanceof Error ? erro.message : 'Valor inválido.', erro: true })
      return
    }

    if (
      !descricaoEdicao.trim() ||
      !categoriaEdicaoValida ||
      !dataEdicao ||
      !Number.isFinite(valorCentavos) ||
      valorCentavos <= 0
    ) {
      setAviso({ texto: 'Preencha todos os campos com valores válidos.', erro: true })
      return
    }

    const transacaoEditada: TransacaoRegistrada = {
      id: transacaoEmEdicao.id,
      descricao: descricaoEdicao,
      tipo: tipoEdicao,
      valorCentavos: tipoEdicao === 'despesa' ? -valorCentavos : valorCentavos,
      categoriaId: categoriaIdEdicao,
      data: dataEdicao,
    }

    const erroEdicao = await onEditarTransacao(transacaoEditada)
    if (erroEdicao === undefined) return
    if (erroEdicao) {
      setAviso({ texto: erroEdicao, erro: true })
      return
    }
    setAviso(null)
    setTransacaoEmEdicao(null)
  }

  return (
    <Stack spacing={{ xs: 2, lg: 2.5 }} sx={{ minWidth: 0 }}>
      <Snackbar open={transacaoEmEdicao === null && transacaoParaExcluir === null && aviso !== null} autoHideDuration={5000} onClose={() => setAviso(null)}>
        <Alert severity={aviso?.erro ? 'error' : 'success'} onClose={() => setAviso(null)} variant="filled">
          {aviso?.texto}
        </Alert>
      </Snackbar>
      <Box>
        <Typography variant="h4" component="h1">Transações</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Cadastre e acompanhe suas movimentações financeiras.
        </Typography>
      </Box>

      <SuperficieVidro aparencia="painel" component="section" aria-labelledby="nova-transacao">
        <CardContent>
          <Typography variant="h6" component="h2" id="nova-transacao" sx={{ mb: 2 }}>
            Nova transação
          </Typography>

          <Box
            component="form"
            aria-labelledby="nova-transacao"
            onSubmit={cadastrarTransacao}
            sx={tema => ({
              display: 'grid',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'minmax(0, 1.35fr) minmax(0, 1fr) auto' },
              gap: 2,
              '& .MuiInputLabel-root:not(.Mui-error):not(.Mui-disabled)': { color: tema.acesso.textoSecundario },
              '& .MuiOutlinedInput-root': {
                minHeight: 52,
                borderRadius: '16px',
                bgcolor: alpha(tema.acesso.texto, 0.045),
                '&:not(.Mui-error):not(.Mui-disabled) fieldset': { borderColor: tema.acesso.textoSecundario },
                '&:not(.Mui-error):not(.Mui-disabled):hover fieldset': { borderColor: tema.acesso.texto },
                '&.Mui-focused:not(.Mui-error) fieldset': { borderColor: tema.acesso.destaque },
                '& input[type="date"]': { colorScheme: tema.palette.mode },
                '@media (prefers-reduced-motion: reduce)': { '& fieldset': { transition: 'none' } },
              },
            })}
          >
            <SeletorTipoLancamento
              value={tipo}
              desabilitado={gravando}
              rotuloAcessivel="Tipo de transação"
              onChange={valor => { setTipo(valor); setCategoriaId('') }}
            />
            <TextField
              label="Descrição"
              disabled={gravando}
              value={descricao}
              onChange={(evento) => setDescricao(evento.target.value)}
              required
              fullWidth
            />


            <TextField
              label="Valor (R$)"
              disabled={gravando}
              type="number"
              value={valor}
              onChange={(evento) => setValor(evento.target.value)}
              slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
              required
              fullWidth
            />

            <TextField
              select
              label="Categoria"
              sx={{ gridColumn: { lg: 1 }, minWidth: 0, '& .MuiSelect-select': { whiteSpace: 'normal', overflowWrap: 'anywhere' } }}
              value={categoriaCadastroValida ? categoriaId : ''}
              disabled={!categoriasProntas || gravando}
              onChange={(evento) => setCategoriaId(evento.target.value)}
              required
              fullWidth
              helperText={!categoriasProntas ? avisoCategorias : categoriasCadastro.length ? 'Selecione uma categoria do tipo escolhido.' : 'Nenhuma categoria para este tipo. Cadastre uma em Categorias.'}
              slotProps={{ select: { MenuProps: { slotProps: { paper: { sx: { maxWidth: 'calc(100vw - 32px)' } } } } } }}
            >
              <MenuItem value="" disabled>Selecione uma categoria</MenuItem>
              {categoriasCadastro.map(c => <MenuItem key={c.id} value={c.id} sx={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{c.nome}</MenuItem>)}
            </TextField>

            <TextField
              label="Data"
              disabled={gravando}
              type="date"
              value={data}
              onChange={(evento) => setData(evento.target.value)}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              required
              fullWidth
            />

            <Button variant="contained" type="submit" startIcon={<Add />} disabled={!categoriasProntas || !transacoesProntas || gravando} sx={tema => ({
              minHeight: 52, alignSelf: 'start', justifySelf: { xs: 'stretch', sm: 'start' },
              '&:not(:disabled)': { background: tema.acesso.botao, color: tema.acesso.textoBotao },
              '&:hover:not(:disabled)': { boxShadow: `0 3px 12px ${alpha(tema.acesso.destaque, 0.35)}` },
              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            })}>
              {gravando ? 'Salvando…' : 'Cadastrar transação'}
            </Button>
          </Box>
          {(erroCategorias || (categoriasProntas && categoriasCadastro.length === 0)) && <Button component={Link} to="/categorias" sx={{ mt: 1, minHeight: 44 }}>{erroCategorias ? 'Ir para Categorias' : 'Cadastrar categorias'}</Button>}
        </CardContent>
      </SuperficieVidro>
      <SuperficieVidro aparencia="painel" component="section" aria-labelledby="historico-transacoes">
        <CardContent>
          <Typography variant="h6" component="h2" id="historico-transacoes" ref={tituloHistorico} tabIndex={-1} sx={{ mb: 2, '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 3 } }}>
            Histórico de transações
          </Typography>

          {avisoTransacoes}
          {temHistorico && (transacoes.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 1.5, px: 1, maxWidth: 440, mx: 'auto' }}>
              <ReceiptLongOutlined aria-hidden="true" sx={{ fontSize: 30, color: 'primary.main', mb: 0.75 }} />
              <Typography variant="h6" component="h3">Seu histórico começa aqui</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>Cadastre sua primeira receita ou despesa no formulário acima.</Typography>
            </Box>
          ) : (
            <Stack component="ul" sx={{ listStyle: 'none', p: 0, m: 0, '& > li + li': { borderTop: 1, borderColor: 'divider' } }}>
              {transacoes.map(transacao => (
                <TransacaoCard
                  key={transacao.id}
                  transacao={transacao}
                  onEditar={() => abrirEdicao(transacao)}
                  onExcluir={() => abrirExclusao(transacao)}
                />
              ))}
            </Stack>
          ))}
        </CardContent>
      </SuperficieVidro>
      <Dialog
        open={transacaoParaExcluir !== null}
        onClose={() => { if (!gravando) setTransacaoParaExcluir(null) }}
        aria-labelledby="titulo-exclusao"
        aria-describedby="descricao-exclusao"
        slotProps={{ transition: { onExited: () => {
          // O botão de origem deixa de existir após confirmar a exclusão.
          const foco = document.activeElement
          if (exclusaoConfirmada.current && (
            !foco || foco === document.body || foco.closest('[aria-labelledby="titulo-exclusao"]')
          )) {
            tituloHistorico.current?.focus()
          }
        } } }}
      >
        <DialogTitle id="titulo-exclusao">Excluir transação</DialogTitle>
        {aviso?.erro && <Alert severity="error" sx={{ mx: 3, mb: 2 }}>{aviso.texto}</Alert>}

        <DialogContent>
          <DialogContentText id="descricao-exclusao" sx={{ overflowWrap: 'anywhere' }}>
            Tem certeza de que deseja excluir "
            {transacaoParaExcluir?.descricao}"? Essa ação não pode ser
            desfeita.
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button autoFocus disabled={gravando} onClick={() => setTransacaoParaExcluir(null)}>
            Cancelar
          </Button>
          <Button
            color="error"
            disabled={gravando || !transacoesProntas}
            onClick={async () => {
              if (transacaoParaExcluir) {
                const erroExclusao = await onExcluirTransacao(transacaoParaExcluir.id)
                if (erroExclusao === undefined) return
                if (erroExclusao) { setAviso({ texto: erroExclusao, erro: true }); return }
                exclusaoConfirmada.current = true
                setAviso({ texto: 'Transação excluída.', erro: false })
              }
              setTransacaoParaExcluir(null)
            }}
          >
            {gravando ? 'Excluindo…' : 'Excluir'}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={transacaoEmEdicao !== null}
        onClose={() => { if (!gravando) setTransacaoEmEdicao(null) }}
        fullWidth
        maxWidth="sm"
        aria-labelledby="titulo-edicao"
      >
        <DialogTitle id="titulo-edicao">Editar transação</DialogTitle>

        {aviso?.erro && (
            <Alert severity="error" sx={{ mx: 3, mb: 2, flexShrink: 0 }} onClose={() => setAviso(null)}>
              {aviso.texto}
            </Alert>
          )}
        <DialogContent>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
              gap: 2.5,
              pt: 1,
              '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' },
            }}
          >
            <TextField
              label="Descrição"
              value={descricaoEdicao}
              disabled={gravando}
              autoFocus
              required
              sx={{ gridColumn: '1 / -1' }}
              onChange={(evento) => setDescricaoEdicao(evento.target.value)}
              fullWidth
            />

            <TextField
              select
              label="Tipo de transação"
              value={tipoEdicao}
              disabled={gravando}
              onChange={(evento) => { setTipoEdicao(evento.target.value as TransacaoRegistrada['tipo']); setCategoriaIdEdicao('') }}
              fullWidth
            >
              <MenuItem value="receita">Receita</MenuItem>
              <MenuItem value="despesa">Despesa</MenuItem>
            </TextField>

            <TextField
              label="Valor (R$)"
              type="number"
              value={valorEdicao}
              disabled={gravando}
              onChange={(evento) => setValorEdicao(evento.target.value)}
              slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
              required
              fullWidth
            />

            <TextField
              select
              label="Categoria"
              value={categoriaEdicaoValida ? categoriaIdEdicao : ''}
              disabled={!categoriasProntas || gravando}
              required
              onChange={(evento) => setCategoriaIdEdicao(evento.target.value)}
              fullWidth
              helperText={!categoriasProntas ? avisoCategorias : categoriasEdicao.length ? 'Selecione uma categoria do tipo escolhido.' : 'Nenhuma categoria para este tipo. Cadastre uma em Categorias.'}
              slotProps={{ select: { MenuProps: { slotProps: { paper: { sx: { maxWidth: 'calc(100vw - 32px)' } } } } } }}
            >
              <MenuItem value="" disabled>Selecione uma categoria</MenuItem>
              {categoriasEdicao.map(c => <MenuItem key={c.id} value={c.id} sx={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{c.nome}</MenuItem>)}
            </TextField>

            <TextField
              label="Data"
              type="date"
              value={dataEdicao}
              disabled={gravando}
              onChange={(evento) => setDataEdicao(evento.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              required
              fullWidth
            />
          </Box>
          {(erroCategorias || (categoriasProntas && categoriasEdicao.length === 0)) && <Button component={Link} to="/categorias" sx={{ mt: 1, minHeight: 44 }}>Ir para Categorias (descarta esta edição)</Button>}
        </DialogContent>

        <DialogActions>
          <Button disabled={gravando} onClick={() => setTransacaoEmEdicao(null)}>Cancelar</Button>
          <Button variant="contained" disabled={!categoriasProntas || !transacoesProntas || gravando} onClick={salvarEdicao}>
            {gravando ? 'Salvando…' : 'Salvar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

export default Transacoes
