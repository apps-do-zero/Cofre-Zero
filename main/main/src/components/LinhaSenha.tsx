import { ReactNode } from 'react';
import { Box, IconButton, Stack, Tooltip } from '@mui/material';
import { Check, Copy } from 'lucide-react';

interface Props {
  texto: string;
  mostrar: boolean;
  colorir: boolean;
  copiado: boolean;
  onCopiar: () => void;
  grande?: boolean;
  erro?: boolean;
  rotuloId?: string;
  extra?: ReactNode;
  semCopiar?: boolean;
}

// Mostra o texto com letras, números e símbolos em cores diferentes (ou oculto) e um botão de copiar.
const corDe = (c: string) => {
  if (/[0-9]/.test(c)) return 'info.main';
  if (/[^A-Za-z0-9]/.test(c)) return 'warning.main';
  return 'inherit';
};

const LinhaSenha = ({ texto, mostrar, colorir, copiado, onCopiar, grande, erro, rotuloId, extra, semCopiar }: Props) => (
  <Stack direction="row" spacing={1} alignItems="center">
    <Box
      role="textbox"
      aria-readonly="true"
      aria-labelledby={rotuloId}
      aria-label={rotuloId ? undefined : mostrar ? 'Senha' : 'Senha oculta'}
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 40,
        px: 1.5,
        py: 0.75,
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'grey.100',
        border: 1,
        borderColor: erro ? 'error.main' : 'grey.300',
        borderRadius: '6px',
        fontSize: grande ? 18 : 14,
        wordBreak: 'break-all',
        userSelect: mostrar ? 'all' : 'none',
        color: 'text.primary',
      }}
    >
      {!mostrar
        ? '•'.repeat(Math.min(texto.length, 24))
        : colorir
          ? Array.from(texto).map((c, i) => (
              <Box component="span" key={i} sx={{ color: corDe(c) }}>
                {c}
              </Box>
            ))
          : texto}
    </Box>
    {extra}
    {!semCopiar && (
      <Tooltip title={copiado ? 'Copiado' : 'Copiar'}>
        <span>
          <IconButton aria-label="Copiar" onClick={onCopiar} disabled={!texto}>
            {copiado ? <Check size={20} strokeWidth={1.75} /> : <Copy size={20} strokeWidth={1.75} />}
          </IconButton>
        </span>
      </Tooltip>
    )}
  </Stack>
);

export default LinhaSenha;
