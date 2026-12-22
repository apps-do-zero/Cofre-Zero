import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Grid,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import CaixaOpcao from 'src/components/CaixaOpcao';
import Deslizante from 'src/components/Deslizante';
import LinhaSenha from 'src/components/LinhaSenha';
import TituloCard from 'src/components/TituloCard';
import { AVISO_FALHA_COPIA, useArmazenado, useAtalhoGerar, useCopiar } from 'src/hooks';
import { baixarArquivo, dataParaNome } from 'src/lib/arquivo';
import { QUANTIDADES } from 'src/lib/gerador';
import {
  API_MAX,
  API_MIN,
  BYTES_OPCOES,
  bitsDoToken,
  ConfigToken,
  gerarToken,
  TIPOS_TOKEN,
  TipoToken,
  TOKEN_PADRAO,
} from 'src/lib/tokens';

const Tokens = ({ ativo }: { ativo: boolean }) => {
  const [cfg, setCfg] = useState<ConfigToken>(TOKEN_PADRAO);
  const [limpar] = useArmazenado('limpar-area-de-transferencia', true);
  const [lista, setLista] = useState<string[]>([]);
  const { copiado, copiar, falhou } = useCopiar(limpar);

  const mudar = (parcial: Partial<ConfigToken>) => setCfg((c) => ({ ...c, ...parcial }));

  const gerar = useCallback(
    () => setLista(Array.from({ length: cfg.quantidade }, () => gerarToken(cfg))),
    [cfg],
  );
  useEffect(gerar, [gerar]);
  useAtalhoGerar(ativo, gerar);

  const bits = useMemo(() => bitsDoToken(cfg), [cfg]);

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto' }}>
      <Typography variant="h3" mb={1}>
        Chaves e tokens
      </Typography>
      <Typography color="text.secondary" mb={3}>
        Gere valores aleatórios para chaves de API, segredos de aplicativos e identificadores. Tudo é
        gerado no seu navegador.
      </Typography>

      <Stack spacing={3}>
        <Card>
          <TituloCard>Opções</TituloCard>

          <Typography variant="subtitle1" id="rotulo-tipo-token">
            Tipo
          </Typography>
          <ToggleButtonGroup
            exclusive
            fullWidth
            size="small"
            color="primary"
            aria-labelledby="rotulo-tipo-token"
            value={cfg.tipo}
            onChange={(_, v: TipoToken | null) => v && mudar({ tipo: v })}
            sx={{ mb: 3, mt: 1 }}
          >
            {(Object.keys(TIPOS_TOKEN) as TipoToken[]).map((t) => (
              <ToggleButton key={t} value={t} sx={{ textTransform: 'none' }}>
                {TIPOS_TOKEN[t]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          {(cfg.tipo === 'hex' || cfg.tipo === 'base64') && (
            <Grid container spacing={2} alignItems="flex-start">
              <Grid item xs={12} sm={4}>
                <TextField
                  select
                  fullWidth
                  label="Tamanho em bytes"
                  value={cfg.bytes}
                  onChange={(e) => mudar({ bytes: Number(e.target.value) })}
                  helperText="32 bytes (256 bits) servem para quase tudo."
                >
                  {BYTES_OPCOES.map((b) => (
                    <MenuItem key={b} value={b}>
                      {b} bytes
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={8}>
                {cfg.tipo === 'hex' ? (
                  <CaixaOpcao
                    marcada={cfg.maiusculas}
                    onChange={() => mudar({ maiusculas: !cfg.maiusculas })}
                    rotulo="Letras maiúsculas"
                    exemplo="A3F9 em vez de a3f9"
                  />
                ) : (
                  <CaixaOpcao
                    marcada={cfg.urlSegura}
                    onChange={() => mudar({ urlSegura: !cfg.urlSegura })}
                    rotulo="Seguro para URL"
                    exemplo="troca + e / por - e _ e tira o ="
                  />
                )}
              </Grid>
            </Grid>
          )}

          {cfg.tipo === 'api' && (
            <>
              <Deslizante
                id="rotulo-tamanho-api"
                rotulo="Caracteres depois do prefixo"
                valor={cfg.tamanhoApi}
                min={API_MIN}
                max={API_MAX}
                onChange={(tamanhoApi) => mudar({ tamanhoApi })}
              />
              <TextField
                label="Prefixo"
                value={cfg.prefixo}
                onChange={(e) => mudar({ prefixo: e.target.value.replace(/\s/g, '') })}
                helperText="Ajuda a reconhecer a chave. Exemplo: sk_ ou meuapp_"
                inputProps={{ maxLength: 16 }}
                sx={{ maxWidth: 320 }}
              />
            </>
          )}

          {cfg.tipo === 'uuid' && (
            <Typography color="text.secondary">
              UUID versão 4, como 3f2b8c1e-9a47-4d6b-b1c0-52e7a4f08d13. Serve de identificador, não
              de segredo.
            </Typography>
          )}

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Quantidade"
                value={cfg.quantidade}
                onChange={(e) => mudar({ quantidade: Number(e.target.value) })}
              >
                {QUANTIDADES.map((q) => (
                  <MenuItem key={q} value={q}>
                    {q}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </Card>

        <Card>
          <TituloCard>{lista.length > 1 ? 'Seus valores' : 'Seu valor'}</TituloCard>
          <Stack spacing={1}>
            {lista.map((t, i) => (
              <LinhaSenha
                key={i}
                texto={t}
                mostrar
                colorir={false}
                grande={lista.length === 1}
                copiado={copiado === `token-${i}`}
                onCopiar={() => copiar(t, `token-${i}`)}
              />
            ))}
          </Stack>
          <Typography variant="body2" color="text.secondary" mt={2}>
            Entropia: {Math.floor(bits)} bits
            {cfg.tipo === 'uuid' && ' (os outros 6 bits do UUID são fixos)'}
          </Typography>

          <Stack direction="row" flexWrap="wrap" gap={2} mt={3}>
            <Button
              variant="contained"
              color="primary"
              onClick={gerar}
              startIcon={<RefreshCw size={20} strokeWidth={1.75} />}
            >
              Gerar valor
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
              onClick={() => copiar(lista.join('\n'), 'todos')}
              startIcon={
                copiado === 'todos' ? (
                  <Check size={20} strokeWidth={1.75} />
                ) : (
                  <Copy size={20} strokeWidth={1.75} />
                )
              }
            >
              {copiado === 'todos' ? 'Copiado' : lista.length > 1 ? 'Copiar todos' : 'Copiar'}
            </Button>
            <Button
              variant="contained"
              color="inherit"
              onClick={() => baixarArquivo(`tokens-${dataParaNome()}.txt`, lista.join('\n') + '\n')}
              startIcon={<Download size={20} strokeWidth={1.75} />}
            >
              Baixar .txt
            </Button>
          </Stack>
          <Typography variant="caption" color="text.secondary" display="block" mt={1}>
            O arquivo .txt fica sem proteção no seu aparelho. Apague depois de usar.
          </Typography>
          {falhou && (
            <Typography variant="caption" color="error" display="block" mt={1} role="alert">
              {AVISO_FALHA_COPIA}
            </Typography>
          )}
        </Card>
      </Stack>
    </Box>
  );
};

export default Tokens;
