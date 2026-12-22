import { createTheme, Theme } from '@mui/material/styles';
import { ptBR } from '@mui/material/locale';
import components from './Components';
import typography from './Typography';
import { shadows, darkshadows } from './Shadows';
import { baseDarkTheme, baselightTheme } from './DefaultColors';
import { raio } from './tema';

export type Modo = 'light' | 'dark';

export const buildTheme = (modo: Modo) => {
  const escuro = modo === 'dark';

  // createTheme junta (deep merge) todos os objetos recebidos.
  const theme = createTheme(
    {
      palette: { mode: modo },
      shape: { borderRadius: raio.md },
      shadows: escuro ? darkshadows : shadows,
      typography,
    },
    escuro ? baseDarkTheme : baselightTheme,
    ptBR,
  );
  // Mescla com o que o createTheme já trouxe (textos do ptBR), em vez de apagar.
  theme.components = { ...theme.components, ...components(theme) } as Theme['components'];

  return theme;
};
