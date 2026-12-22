import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material';

interface Props {
  marcada: boolean;
  onChange: () => void;
  rotulo: string;
  exemplo?: string;
  desativada?: boolean;
}

// Caixa de seleção com rótulo e exemplo curto embaixo.
const CaixaOpcao = ({ marcada, onChange, rotulo, exemplo, desativada }: Props) => (
  <FormControlLabel
    sx={{ minHeight: 40, alignItems: 'center' }}
    disabled={desativada}
    control={<Checkbox checked={marcada} onChange={onChange} />}
    label={
      <Box>
        <Typography>{rotulo}</Typography>
        {exemplo && (
          <Typography variant="body2" color="text.secondary">
            {exemplo}
          </Typography>
        )}
      </Box>
    }
  />
);

export default CaixaOpcao;
