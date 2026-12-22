import { Slider, Stack, Typography } from '@mui/material';

interface Props {
  id: string;
  rotulo: string;
  valor: number;
  min: number;
  max: number;
  onChange: (valor: number) => void;
}

// Slider com rótulo em cima e o valor atual ao lado.
const Deslizante = ({ id, rotulo, valor, min, max, onChange }: Props) => (
  <>
    <Typography variant="subtitle1" id={id}>
      {rotulo}
    </Typography>
    <Stack direction="row" spacing={2} alignItems="center" mb={2}>
      <Slider
        aria-labelledby={id}
        value={valor}
        min={min}
        max={max}
        onChange={(_, v) => onChange(v as number)}
      />
      <Typography sx={{ minWidth: 32, textAlign: 'right' }}>{valor}</Typography>
    </Stack>
  </>
);

export default Deslizante;
