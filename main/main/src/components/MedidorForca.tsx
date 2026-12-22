import { Box, Stack, Typography } from '@mui/material';
import { NIVEIS, tempoParaQuebrar } from 'src/lib/forca';

interface Props {
  nivel: number;
  bits: number;
  desativado?: boolean;
  detalhes?: boolean;
}

// Medidor de 4 barras. O nível também aparece em texto, não só pela cor.
const MedidorForca = ({ nivel, bits, desativado, detalhes = true }: Props) => (
  <Box aria-live="polite">
    <Stack direction="row" spacing={1}>
      {NIVEIS.map((n, i) => (
        <Box
          key={n.rotulo}
          sx={{
            flex: 1,
            height: 4,
            borderRadius: '2px',
            // As barras preenchidas usam a cor do nível atual (Forte = todas verdes).
            bgcolor: i < nivel && !desativado ? NIVEIS[nivel - 1].cor : 'grey.300',
          }}
        />
      ))}
    </Stack>
    <Typography variant="body2" color="text.secondary" mt={1}>
      Força: {desativado ? '—' : NIVEIS[nivel - 1].rotulo}
    </Typography>
    {detalhes && !desativado && (
      <>
        <Typography variant="body2" color="text.secondary">
          Entropia: {Math.floor(bits)} bits
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Tempo estimado para quebrar: {tempoParaQuebrar(bits)}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Estimativa para um ataque offline de 10 bilhões de tentativas por segundo.
        </Typography>
      </>
    )}
  </Box>
);

export default MedidorForca;
