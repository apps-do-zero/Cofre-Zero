// Padrão visual "apps do zero". Todas as cores do app vivem aqui, com os nomes do CLAUDE.md.
// Não escreva código de cor solto no resto do projeto: importe daqui ou use o tema do MUI.

export interface CoresTema {
  bg: string;
  surface: string;
  surface2: string;
  line: string;
  lineStrong: string;
  ink: string;
  inkMuted: string;
  green: string;
  greenHover: string;
  greenSoft: string;
  onGreen: string;
  danger: string;
  warning: string;
  info: string;
}

export const coresEscuro: CoresTema = {
  bg: '#0d1117',
  surface: '#161b22',
  surface2: '#1f2630',
  line: '#2d3542',
  lineStrong: '#6b7689',
  ink: '#e6edf3',
  inkMuted: '#9aa6b2',
  green: '#39ff14',
  greenHover: '#7dff5e',
  greenSoft: '#12301a',
  onGreen: '#0d1117',
  danger: '#ff6b6b',
  warning: '#ffb020',
  info: '#58a6ff',
};

export const coresClaro: CoresTema = {
  bg: '#f6f8fa',
  surface: '#ffffff',
  surface2: '#eef1f4',
  line: '#d0d7de',
  lineStrong: '#8c959f',
  ink: '#0d1117',
  inkMuted: '#57606a',
  green: '#1a7f37',
  greenHover: '#116329',
  greenSoft: '#dafbe1',
  onGreen: '#ffffff',
  danger: '#cf222e',
  warning: '#9a6700',
  info: '#0969da',
};

export const raio = { sm: 4, md: 6, lg: 10 } as const;

// Brilho leve verde do hover do botão principal (verde #39ff14 com 22% de opacidade).
export const brilhoVerde = '0 0 0 3px rgba(57,255,20,.22)';

export const alturaBarraTopo = 56;
export const nomeApp = 'Cofre Zero';
export const tituloJanela = `${nomeApp} · apps do zero`;
