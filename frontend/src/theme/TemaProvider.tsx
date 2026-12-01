import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { createTheme, CssBaseline, ThemeProvider } from '@mui/material'
import { ContextoTema } from './ContextoTema'
import { useEffect } from 'react'

type TokensVidro = {
  superficie: string
  opaca: string
  borda: string
  blur: string
  sombra: string
  luzInterna: string
  sombraDestaque: string
  iluminacao: string
  fundoDashboard: string
  destaque: string
}

type TokensAcesso = {
  base: string
  grafite: string
  halo: string
  texto: string
  textoSecundario: string
  superficie: string
  opaca: string
  borda: string
  destaque: string
  botao: string
  textoBotao: string
}

declare module '@mui/material/styles' {
  interface Theme { glass: TokensVidro; acesso: TokensAcesso }
  interface ThemeOptions { glass?: TokensVidro; acesso?: TokensAcesso }
}

export default function TemaProvider({ children }: { children: ReactNode }) {
  const [modo, setModo] = useState<'light' | 'dark'>(() => {
    try {
      const salvo = localStorage.getItem('yfc-tema')
      if (salvo === 'light' || salvo === 'dark') return salvo
    } catch { /* Armazenamento opcional. */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const tema = useMemo(() => createTheme({
    acesso: modo === 'dark' ? {
      base: '#04100E', grafite: '#141A1D', halo: '#007B50',
      texto: '#F4FAF7', textoSecundario: '#BBCDC5',
      superficie: 'rgba(13, 24, 24, 0.82)', opaca: '#101B1B',
      borda: '#55736B', destaque: '#00ED96',
      botao: 'linear-gradient(#12DE88, #08BA70)', textoBotao: '#061711',
    } : {
      base: '#F2F8F5', grafite: '#E1EEE8', halo: '#B9E5D4',
      texto: '#17332A', textoSecundario: '#456359',
      superficie: 'rgba(255, 255, 255, 0.90)', opaca: '#FFFFFF',
      borda: '#778F85', destaque: '#087A54',
      botao: 'linear-gradient(#087A54, #056344)', textoBotao: '#FFFFFF',
    },
    glass: {
      superficie: modo === 'light' ? 'rgba(255,255,255,0.88)' : 'rgba(31,33,37,0.90)',
      opaca: modo === 'light' ? '#ffffff' : '#1f2125',
      borda: modo === 'light' ? 'rgba(24,24,27,0.12)' : 'rgba(255,255,255,0.14)',
      blur: '8px',
      sombra: modo === 'light' ? '0 2px 4px rgba(24,24,27,0.03), 0 10px 28px rgba(24,24,27,0.06)' : '0 2px 4px rgba(0,0,0,0.12), 0 10px 28px rgba(0,0,0,0.22)',
      luzInterna: modo === 'light' ? 'inset 0 1px 0 rgba(255,255,255,0.90)' : 'inset 0 1px 0 rgba(255,255,255,0.08)',
      sombraDestaque: modo === 'light' ? '0 8px 28px rgba(8,127,104,0.10)' : '0 8px 28px rgba(0,0,0,0.28)',
      iluminacao: modo === 'light'
        ? 'radial-gradient(ellipse at top right, rgba(8,127,104,0.07), transparent 65%)'
        : 'radial-gradient(ellipse at top right, rgba(101,219,192,0.08), transparent 65%)',
      fundoDashboard: modo === 'light'
        ? 'radial-gradient(ellipse at top left, #dceee7, #f4f4f5 70%)'
        : 'radial-gradient(ellipse at top left, #20372f, #18181b 70%)',
      destaque: modo === 'light' ? '#087f68' : '#65dbc0',
    },
    palette: {
      mode: modo,
      primary: { main: modo === 'light' ? '#087f68' : '#65dbc0' },
      background: { default: modo === 'light' ? '#f4f7f8' : '#10191e', paper: modo === 'light' ? '#ffffff' : '#19262d' },
      text: { primary: modo === 'light' ? '#172d36' : '#edf5f6', secondary: modo === 'light' ? '#596f79' : '#adc0c8' },
      success: { main: modo === 'light' ? '#087f68' : '#65dbc0' },
      error: { main: modo === 'light' ? '#c43d55' : '#ff91a3' },
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily: '"Segoe UI", system-ui, sans-serif',
      h4: { fontWeight: 750, fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', letterSpacing: '-0.04em' },
      h5: { fontWeight: 700 }, h6: { fontWeight: 700 },
      button: { textTransform: 'none', fontWeight: 650 },
    },
    components: {
      MuiButtonBase: { styleOverrides: { root: { '&.Mui-focusVisible': { outline: `3px solid ${modo === 'light' ? '#087f68' : '#65dbc0'}`, outlineOffset: 3 } } } },
      MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: '1px solid', borderColor: modo === 'light' ? '#e1e9ec' : '#2c3d46' } } },
      MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 10, padding: '10px 18px' } } },
      MuiCardContent: { styleOverrides: { root: { padding: 24 } } },
      MuiTableCell: { styleOverrides: { head: { fontWeight: 700, whiteSpace: 'nowrap' } } },
    },
  }), [modo])
  useEffect(() => {
    try { localStorage.setItem('yfc-tema', modo) } catch { /* Armazenamento opcional. */ }
  }, [modo])
  const controle = useMemo(() => ({
    modo,
    alternar: () => setModo(atual => {
      const proximo = atual === 'light' ? 'dark' : 'light'
      return proximo
    }),
  }), [modo])
  return <ContextoTema.Provider value={controle}><ThemeProvider theme={tema}>
    <CssBaseline />
    {children}
  </ThemeProvider></ContextoTema.Provider>
}
