import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from '@mui/material';
import { RefreshCw } from 'lucide-react';
import CampoSenha from 'src/components/CampoSenha';
import MedidorForca from 'src/components/MedidorForca';
import { avaliarSenha } from 'src/lib/forca';
import { Item } from 'src/lib/cofre';
import { PADRAO } from 'src/lib/gerador';
import { gerarSenha, montarPools } from 'src/lib/senha';

interface Props {
  item: Item | null; // null = fechado
  novo: boolean;
  // Devolve a mensagem de erro, ou null se salvou (aí quem chama fecha o diálogo).
  onSalvar: (item: Item) => Promise<string | null>;
  onCancelar: () => void;
}

// Senha de 20 caracteres com o padrão do gerador, para preencher o campo com um clique.
const novaSenha = (): string => {
  const cfg = { ...PADRAO.senha, tamanho: 20 };
  return gerarSenha(cfg, montarPools(cfg)) ?? '';
};

const Formulario = ({ item, novo, onSalvar, onCancelar }: Omit<Props, 'item'> & { item: Item }) => {
  const [rascunho, setRascunho] = useState<Item>(item);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const mudar = (parcial: Partial<Item>) => setRascunho((r) => ({ ...r, ...parcial }));
  const ehNota = rascunho.tipo === 'nota';
  const av = useMemo(() => avaliarSenha(rascunho.senha), [rascunho.senha]);
  const valido = rascunho.titulo.trim() !== '';

  // Se salvar falhar, o diálogo continua aberto com o que você digitou, para tentar de novo.
  const salvar = async () => {
    if (!valido || salvando) return;
    setSalvando(true);
    setErro(null);
    const mensagem = await onSalvar({ ...rascunho, titulo: rascunho.titulo.trim(), atualizado: Date.now() });
    if (mensagem !== null) {
      setErro(mensagem);
      setSalvando(false);
    }
  };

  return (
    <>
      <DialogTitle>{novo ? 'Novo item' : 'Editar item'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} pt={1}>
          {erro && (
            <Alert severity="error" variant="outlined" role="alert">
              {erro}
            </Alert>
          )}
          {novo && (
            <ToggleButtonGroup
              exclusive
              fullWidth
              size="small"
              color="primary"
              aria-label="Tipo do item"
              value={rascunho.tipo}
              onChange={(_, v: Item['tipo'] | null) => v && mudar({ tipo: v })}
            >
              <ToggleButton value="senha" sx={{ textTransform: 'none' }}>
                Senha
              </ToggleButton>
              <ToggleButton value="nota" sx={{ textTransform: 'none' }}>
                Nota segura
              </ToggleButton>
            </ToggleButtonGroup>
          )}

          <TextField
            autoFocus
            required
            fullWidth
            label="Título"
            value={rascunho.titulo}
            onChange={(e) => mudar({ titulo: e.target.value })}
            helperText={ehNota ? 'Exemplo: Códigos de recuperação' : 'Exemplo: E-mail principal'}
          />

          {ehNota ? (
            <TextField
              fullWidth
              multiline
              minRows={6}
              maxRows={14}
              label="Nota"
              value={rascunho.nota}
              onChange={(e) => mudar({ nota: e.target.value })}
              helperText="Fica criptografada junto com o resto do cofre."
              sx={{ '& .MuiOutlinedInput-input': { height: 'auto' } }}
            />
          ) : (
            <>
              <TextField
                fullWidth
                label="Site"
                value={rascunho.site}
                onChange={(e) => mudar({ site: e.target.value })}
                helperText="Opcional. Exemplo: exemplo.com.br"
              />
              <TextField
                fullWidth
                label="Usuário ou e-mail"
                value={rascunho.usuario}
                onChange={(e) => mudar({ usuario: e.target.value })}
                autoComplete="off"
              />
              <Box>
                <CampoSenha
                  fullWidth
                  label="Senha"
                  value={rascunho.senha}
                  onChange={(e) => mudar({ senha: e.target.value })}
                  autoComplete="off"
                  inputProps={{ spellCheck: false }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Tooltip title="Gerar senha forte">
                          <IconButton aria-label="Gerar senha forte" onClick={() => mudar({ senha: novaSenha() })}>
                            <RefreshCw size={20} strokeWidth={1.75} />
                          </IconButton>
                        </Tooltip>
                      </InputAdornment>
                    ),
                  }}
                />
                {rascunho.senha && (
                  <Box mt={1}>
                    <MedidorForca nivel={av.nivel} bits={av.bits} detalhes={false} />
                  </Box>
                )}
              </Box>
              <TextField
                fullWidth
                multiline
                minRows={2}
                maxRows={6}
                label="Observações"
                value={rascunho.nota}
                onChange={(e) => mudar({ nota: e.target.value })}
                helperText="Opcional."
                sx={{ '& .MuiOutlinedInput-input': { height: 'auto' } }}
              />
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button variant="contained" color="primary" onClick={salvar} disabled={!valido || salvando}>
          Salvar item
        </Button>
      </DialogActions>
    </>
  );
};

const ItemDialogo = ({ item, novo, onSalvar, onCancelar }: Props) => (
  <Dialog open={item !== null} onClose={onCancelar} maxWidth="sm" fullWidth>
    {/* A chave recria o formulário a cada item aberto, sem resquício do anterior. */}
    {item && <Formulario key={item.id} item={item} novo={novo} onSalvar={onSalvar} onCancelar={onCancelar} />}
  </Dialog>
);

export default ItemDialogo;
