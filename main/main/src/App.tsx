import { useMemo, useState } from 'react';
import { Box, Container, CssBaseline, Tab, Tabs, ThemeProvider } from '@mui/material';
import { Gauge, KeyRound, Lock, Wand2 } from 'lucide-react';
import { buildTheme, Modo } from './theme/Theme';
import Header from './components/Header';
import { useArmazenado } from './hooks';
import Cofre from './paginas/Cofre';
import Gerador from './paginas/Gerador';
import TestarSenha from './paginas/TestarSenha';
import Tokens from './paginas/Tokens';

const ABAS = [
  { id: 'gerador', rotulo: 'Gerador', icone: <Wand2 size={18} strokeWidth={1.75} /> },
  { id: 'testar', rotulo: 'Testar senha', icone: <Gauge size={18} strokeWidth={1.75} /> },
  { id: 'tokens', rotulo: 'Chaves e tokens', icone: <KeyRound size={18} strokeWidth={1.75} /> },
  { id: 'cofre', rotulo: 'Cofre', icone: <Lock size={18} strokeWidth={1.75} /> },
] as const;
type IdAba = (typeof ABAS)[number]['id'];

// Tema escuro é o padrão; claro é opcional e fica lembrado neste navegador.
function App() {
  const [modo, setModo] = useArmazenado<Modo>('tema', 'dark');
  const [aba, setAba] = useState<IdAba>('gerador');
  const theme = useMemo(() => buildTheme(modo), [modo]);

  // Todas as abas ficam montadas (só escondidas): assim o cofre aberto não se perde ao trocar de aba.
  const painel = (id: IdAba, conteudo: React.ReactNode) => (
    <Box role="tabpanel" id={`painel-${id}`} aria-labelledby={`aba-${id}`} hidden={aba !== id}>
      {conteudo}
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Header escuro={modo === 'dark'} onAlternarTema={() => setModo(modo === 'dark' ? 'light' : 'dark')} />
      <Container sx={{ py: 4, maxWidth: 'lg' }}>
        <Box sx={{ maxWidth: 960, mx: 'auto', mb: 3, borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={aba}
            onChange={(_, v: IdAba) => setAba(v)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Ferramentas"
          >
            {ABAS.map((a) => (
              <Tab
                key={a.id}
                value={a.id}
                id={`aba-${a.id}`}
                aria-controls={`painel-${a.id}`}
                label={a.rotulo}
                icon={a.icone}
                iconPosition="start"
                sx={{ textTransform: 'none', minHeight: 48 }}
              />
            ))}
          </Tabs>
        </Box>
        <Box sx={{ minHeight: 'calc(100vh - 220px)' }}>
          {painel('gerador', <Gerador ativo={aba === 'gerador'} />)}
          {painel('testar', <TestarSenha />)}
          {painel('tokens', <Tokens ativo={aba === 'tokens'} />)}
          {painel('cofre', <Cofre />)}
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
