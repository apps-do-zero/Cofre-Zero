import { useMemo, useState } from 'react';
import { Box, Container, CssBaseline, Tab, Tabs, ThemeProvider, useMediaQuery } from '@mui/material';
import { Gauge, KeyRound, Lock, Wand2 } from 'lucide-react';
import { buildTheme, Modo } from './theme/Theme';
import Header from './components/Header';
import { useArmazenado } from './hooks';
import Cofre from './paginas/Cofre';
import Gerador from './paginas/Gerador';
import TestarSenha from './paginas/TestarSenha';
import Tokens from './paginas/Tokens';

// Aba "Cofre" escondida até a revisão da criptografia. Mude para true para ela voltar.
const COFRE_ATIVO = false;

const TODAS_ABAS = [
  { id: 'gerador', rotulo: 'Gerador', icone: <Wand2 size={18} strokeWidth={1.75} /> },
  { id: 'testar', rotulo: 'Testar senha', icone: <Gauge size={18} strokeWidth={1.75} /> },
  { id: 'tokens', rotulo: 'Chaves e tokens', icone: <KeyRound size={18} strokeWidth={1.75} /> },
  { id: 'cofre', rotulo: 'Cofre', icone: <Lock size={18} strokeWidth={1.75} /> },
] as const;
type IdAba = (typeof TODAS_ABAS)[number]['id'];
const ABAS = TODAS_ABAS.filter((a) => COFRE_ATIVO || a.id !== 'cofre');

// Tema escuro é o padrão; claro é opcional e fica lembrado neste navegador.
function App() {
  const [modo, setModo] = useArmazenado<Modo>('tema', 'dark');
  const [aba, setAba] = useState<IdAba>('gerador');
  const theme = useMemo(() => buildTheme(modo), [modo]);
  // Em telas muito estreitas as abas mostram só o ícone; o nome fica na dica.
  const soIcones = useMediaQuery('(max-width:479.95px)');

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
            allowScrollButtonsMobile
            aria-label="Ferramentas"
          >
            {ABAS.map((a) => (
              <Tab
                key={a.id}
                value={a.id}
                id={`aba-${a.id}`}
                aria-controls={`painel-${a.id}`}
                label={soIcones ? undefined : a.rotulo}
                title={soIcones ? a.rotulo : undefined}
                aria-label={soIcones ? a.rotulo : undefined}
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
          {COFRE_ATIVO && painel('cofre', <Cofre />)}
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
