import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Slider,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { IconCheck, IconCopy, IconRefresh } from '@tabler/icons-react';
import PageContainer from 'src/components/container/PageContainer';

const TAMANHO_MIN = 8;
const TAMANHO_MAX = 64;

const GRUPOS = {
  maiusculas: { rotulo: 'Letras maiúsculas', exemplo: 'A–Z', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  minusculas: { rotulo: 'Letras minúsculas', exemplo: 'a–z', chars: 'abcdefghijklmnopqrstuvwxyz' },
  numeros: { rotulo: 'Números', exemplo: '0–9', chars: '0123456789' },
  simbolos: { rotulo: 'Símbolos', exemplo: '! @ # $ %', chars: '!@#$%&*()-_=+[]{};:,.?/' },
} as const;

type Grupo = keyof typeof GRUPOS;
type Opcoes = Record<Grupo, boolean>;

// Número aleatório uniforme em [0, max), sem viés (descarta valores que enviesariam o resto).
const sortear = (max: number): number => {
  const limite = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limite);
  return buf[0] % max;
};

const gerarSenha = (tamanho: number, opcoes: Opcoes): string => {
  const ativos = (Object.keys(GRUPOS) as Grupo[]).filter((g) => opcoes[g]);
  if (ativos.length === 0) return '';
  const todos = ativos.map((g) => GRUPOS[g].chars).join('');
  // Garante ao menos um caractere de cada grupo marcado.
  const chars = ativos.map((g) => GRUPOS[g].chars[sortear(GRUPOS[g].chars.length)]);
  while (chars.length < tamanho) chars.push(todos[sortear(todos.length)]);
  // Embaralha (Fisher–Yates).
  for (let i = chars.length - 1; i > 0; i--) {
    const j = sortear(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
};

const NIVEIS = [
  { rotulo: 'Fraca', cor: 'error.main' },
  { rotulo: 'Razoável', cor: 'warning.main' },
  { rotulo: 'Boa', cor: 'info.main' },
  { rotulo: 'Forte', cor: 'primary.main' },
] as const;

const calcularNivel = (tamanho: number, opcoes: Opcoes): number => {
  const variedade = Object.values(opcoes).filter(Boolean).length;
  const bits = tamanho * Math.log2(
    (Object.keys(GRUPOS) as Grupo[])
      .filter((g) => opcoes[g])
      .reduce((soma, g) => soma + GRUPOS[g].chars.length, 0) || 1,
  );
  if (variedade === 0 || bits < 40) return 1;
  if (bits < 60) return 2;
  if (bits < 90) return 3;
  return 4;
};

const GeradorDeSenhas = () => {
  const [tamanho, setTamanho] = useState(16);
  const [opcoes, setOpcoes] = useState<Opcoes>({
    maiusculas: true,
    minusculas: true,
    numeros: true,
    simbolos: true,
  });
  const [senha, setSenha] = useState('');
  const [copiado, setCopiado] = useState(false);

  const semOpcao = !Object.values(opcoes).some(Boolean);
  const nivel = useMemo(() => calcularNivel(tamanho, opcoes), [tamanho, opcoes]);

  const gerar = useCallback(() => {
    setSenha(gerarSenha(tamanho, opcoes));
    setCopiado(false);
  }, [tamanho, opcoes]);

  const copiar = useCallback(async () => {
    if (!senha) return;
    await navigator.clipboard.writeText(senha);
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 2000);
  }, [senha]);

  // Gera uma senha ao abrir e sempre que as opções mudam.
  useEffect(() => {
    gerar();
  }, [gerar]);

  // Atalho: Ctrl+G gera uma nova senha.
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        gerar();
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [gerar]);

  const alternar = (grupo: Grupo) => setOpcoes((o) => ({ ...o, [grupo]: !o[grupo] }));

  return (
    <PageContainer title="Gerador de senhas · Cofre Zero" description="Gere senhas seguras">
      <Box>
        <Typography variant="h3" mb={1}>
          Gerador de senhas
        </Typography>
        <Typography color="text.secondary" mb={3}>
          Crie uma senha forte. Ela é gerada no seu navegador e não é enviada a lugar nenhum.
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={7}>
            <Card>
              <Typography variant="h5" mb={2}>
                Sua senha
                <Box component="span" sx={{ color: 'primary.main' }}>
                  _
                </Box>
              </Typography>

              <TextField
                fullWidth
                label="Senha gerada"
                value={senha}
                error={semOpcao}
                helperText={
                  semOpcao
                    ? 'Marque ao menos um tipo de caractere para gerar a senha.'
                    : 'Clique em Copiar para usar a senha onde precisar.'
                }
                InputProps={{
                  readOnly: true,
                  sx: { '& input': { fontSize: 18 } },
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip title="Gerar outra senha">
                        <span>
                          <IconButton aria-label="Gerar outra senha" onClick={gerar} disabled={semOpcao}>
                            <IconRefresh size={20} stroke={1.75} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </InputAdornment>
                  ),
                }}
              />

              <Box mt={3} aria-live="polite">
                <Stack direction="row" spacing={1}>
                  {NIVEIS.map((n, i) => (
                    <Box
                      key={n.rotulo}
                      sx={{
                        flex: 1,
                        height: 4,
                        borderRadius: '2px',
                        bgcolor: i < nivel && !semOpcao ? n.cor : 'grey.300',
                      }}
                    />
                  ))}
                </Stack>
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Força: {semOpcao ? '—' : NIVEIS[nivel - 1].rotulo}
                </Typography>
              </Box>

              <Stack direction="row" spacing={2} mt={3}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={gerar}
                  disabled={semOpcao}
                  startIcon={<IconRefresh size={20} stroke={1.75} />}
                >
                  Gerar senha
                  <Chip
                    label="Ctrl+G"
                    size="small"
                    variant="outlined"
                    sx={{ ml: 1, color: 'inherit', borderColor: 'currentColor' }}
                  />
                </Button>
                <Button
                  variant="contained"
                  color="inherit"
                  onClick={copiar}
                  disabled={!senha || semOpcao}
                  startIcon={
                    copiado ? (
                      <IconCheck size={20} stroke={1.75} />
                    ) : (
                      <IconCopy size={20} stroke={1.75} />
                    )
                  }
                >
                  {copiado ? 'Copiado' : 'Copiar'}
                </Button>
              </Stack>
            </Card>
          </Grid>

          <Grid item xs={12} md={5}>
            <Card>
              <Typography variant="h5" mb={2}>
                Opções
                <Box component="span" sx={{ color: 'primary.main' }}>
                  _
                </Box>
              </Typography>

              <Typography variant="subtitle1" id="rotulo-tamanho">
                Tamanho
              </Typography>
              <Stack direction="row" spacing={2} alignItems="center" mb={3}>
                <Slider
                  aria-labelledby="rotulo-tamanho"
                  value={tamanho}
                  min={TAMANHO_MIN}
                  max={TAMANHO_MAX}
                  onChange={(_, v) => setTamanho(v as number)}
                />
                <Typography sx={{ minWidth: 32, textAlign: 'right' }}>{tamanho}</Typography>
              </Stack>

              <Stack>
                {(Object.keys(GRUPOS) as Grupo[]).map((g) => (
                  <FormControlLabel
                    key={g}
                    sx={{ minHeight: 40, alignItems: 'center' }}
                    control={<Checkbox checked={opcoes[g]} onChange={() => alternar(g)} />}
                    label={
                      <Box>
                        <Typography>{GRUPOS[g].rotulo}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {GRUPOS[g].exemplo}
                        </Typography>
                      </Box>
                    }
                  />
                ))}
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </PageContainer>
  );
};

export default GeradorDeSenhas;
