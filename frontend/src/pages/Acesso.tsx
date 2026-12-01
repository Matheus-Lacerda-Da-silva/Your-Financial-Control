import { useState } from 'react'
import type { FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Alert, Box, Button, InputAdornment, Stack, TextField, Typography } from '@mui/material'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import LockOutlined from '@mui/icons-material/LockOutlined'
import CampoSenha from '../components/CampoSenha'
import { validarEmail } from '../utils/validacaoAcesso'

export default function Acesso({ auth }: { auth: Pick<SupabaseClient['auth'], 'signInWithPassword'> }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [mensagemErro, setMensagemErro] = useState('')

  const entrar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (carregando) return
    setEnviado(true)
    setMensagemErro('')
    if (!validarEmail(email) || !senha.trim()) return
    setCarregando(true)
    try {
      const { error } = await auth.signInWithPassword({ email: email.trim(), password: senha })
      if (error?.code === 'email_not_confirmed') {
        setMensagemErro('Confirme seu e-mail antes de entrar.')
      } else if (error?.code === 'invalid_credentials') {
        setMensagemErro('E-mail ou senha incorretos.')
      } else if (error) {
        setMensagemErro('Não foi possível entrar agora. Tente novamente.')
      } else {
        setSenha('')
      }
    } catch {
      setMensagemErro('Não foi possível entrar agora. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  return <>
    <Typography variant="h4" component="h1" sx={{ textAlign: 'center', fontSize: 'clamp(1.65rem, 2.2vw, 1.9rem)' }}>Bem-vindo de volta!</Typography>
    <Typography sx={{ textAlign: 'center', mt: 1, mb: 3, color: tema => tema.acesso.textoSecundario }}>Acesse sua conta para continuar.</Typography>
    <Stack spacing={2}>
      {mensagemErro && <Alert severity="error">{mensagemErro}</Alert>}
      <Box component="form" onSubmit={entrar} aria-busy={carregando} noValidate>
        <Stack spacing={2}>
          <TextField id="email-acesso" slotProps={{ input: { startAdornment: <InputAdornment position="start"><EmailOutlined aria-hidden="true" /></InputAdornment> } }} name="email" label="E-mail" type="email" value={email} onChange={evento => setEmail(evento.target.value)} autoComplete="email" autoCapitalize="none" required fullWidth error={enviado && !validarEmail(email)} helperText={enviado && !validarEmail(email) ? 'Informe um e-mail válido.' : undefined} />
          <CampoSenha icone={<LockOutlined aria-hidden="true" />} id="senha-acesso" value={senha} onChange={setSenha} autoComplete="current-password" error={enviado && !senha.trim()} helperText={enviado && !senha.trim() ? 'Informe sua senha.' : undefined} />
          <Button type="submit" variant="contained" size="large" fullWidth loading={carregando}>Entrar</Button>
        </Stack>
      </Box>
    </Stack>
  </>
}
