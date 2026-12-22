import { Shadows } from '@mui/material/styles/shadows';

// Sombras suaves, sem sombra forte. O índice 0 é "none" (exigido pelo MUI: 25 itens).
const pequena = (alfa: number) => `0 1px 2px rgba(0,0,0,${alfa})`;
const card = (alfa: number) => `0 8px 24px rgba(0,0,0,${alfa})`;

const montar = (alfaPequena: number, alfaCard: number): Shadows =>
  Array.from({ length: 25 }, (_, i) => {
    if (i === 0) return 'none';
    return i < 8 ? pequena(alfaPequena) : card(alfaCard);
  }) as Shadows;

const shadows = montar(0.12, 0.12);
const darkshadows = montar(0.3, 0.45);

export { shadows, darkshadows };
