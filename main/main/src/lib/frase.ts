import { PALAVRAS } from '../palavras';
import { PALAVRAS_EN } from '../palavrasEn';
import { sortear, sortearDe } from './aleatorio';

export const PALAVRAS_MIN = 3;
export const PALAVRAS_MAX = 10;

export const IDIOMAS = {
  pt: { rotulo: 'Português', palavras: PALAVRAS },
  en: { rotulo: 'Inglês', palavras: PALAVRAS_EN },
} as const;
export type Idioma = keyof typeof IDIOMAS;

// Símbolos que o separador "Símbolo aleatório" sorteia.
const SIMBOLOS_SEPARADOR = Array.from('!@#$%&*-_=+.:;');

export const SEPARADORES = {
  hifen: { rotulo: 'Hífen ( - )', valor: '-' },
  espaco: { rotulo: 'Espaço', valor: ' ' },
  ponto: { rotulo: 'Ponto ( . )', valor: '.' },
  sublinhado: { rotulo: 'Sublinhado ( _ )', valor: '_' },
  simbolo: { rotulo: 'Símbolo aleatório', valor: null },
  nenhum: { rotulo: 'Nenhum', valor: '' },
} as const;
export type Separador = keyof typeof SEPARADORES;

export const POSICOES_NUMERO = {
  nenhum: 'Sem número',
  inicio: 'No início',
  fim: 'No final',
} as const;
export type PosicaoNumero = keyof typeof POSICOES_NUMERO;

export interface ConfigFrase {
  palavras: number;
  separador: Separador;
  capitalizar: boolean;
  numero: PosicaoNumero;
  idioma: Idioma;
}

export const gerarFrase = (cfg: ConfigFrase): string => {
  const lista = IDIOMAS[cfg.idioma].palavras;
  const partes: string[] = Array.from({ length: cfg.palavras }, () => {
    const p = sortearDe(lista);
    return cfg.capitalizar ? p[0].toUpperCase() + p.slice(1) : p;
  });
  if (cfg.numero !== 'nenhum') {
    const numero = String(sortear(100)).padStart(2, '0');
    if (cfg.numero === 'inicio') partes.unshift(numero);
    else partes.push(numero);
  }

  const fixo = SEPARADORES[cfg.separador].valor;
  return partes.reduce(
    (texto, parte, i) => (i === 0 ? parte : texto + (fixo ?? sortearDe(SIMBOLOS_SEPARADOR)) + parte),
    '',
  );
};

export const bitsDaFrase = (cfg: ConfigFrase): number => {
  const comNumero = cfg.numero !== 'nenhum';
  const partes = cfg.palavras + (comNumero ? 1 : 0);
  const porPalavra = Math.log2(IDIOMAS[cfg.idioma].palavras.length);
  const porSeparador = SEPARADORES[cfg.separador].valor === null ? Math.log2(SIMBOLOS_SEPARADOR.length) : 0;
  return (
    cfg.palavras * porPalavra + (comNumero ? Math.log2(100) : 0) + (partes - 1) * porSeparador
  );
};
