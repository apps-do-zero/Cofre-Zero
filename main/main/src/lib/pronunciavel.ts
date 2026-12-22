import { sortear, sortearDe } from './aleatorio';

// Alterna consoante e vogal, como "bako-mite-zuro". Fácil de ler, ditar e digitar no celular.
const CONSOANTES = Array.from('bdfgjklmnprstvz');
const VOGAIS = Array.from('aeiou');

export const PRON_MIN = 8;
export const PRON_MAX = 40;
const TAMANHO_BLOCO = 4;

export interface ConfigPronunciavel {
  tamanho: number;
  blocos: boolean;
  misturarMaiusculas: boolean;
  comNumero: boolean;
}

export const gerarPronunciavel = (cfg: ConfigPronunciavel): string => {
  const letras = Array.from({ length: cfg.tamanho }, (_, i) => {
    const l = sortearDe(i % 2 === 0 ? CONSOANTES : VOGAIS);
    return cfg.misturarMaiusculas && sortear(2) === 1 ? l.toUpperCase() : l;
  });
  const partes: string[] = [];
  const passo = cfg.blocos ? TAMANHO_BLOCO : cfg.tamanho;
  for (let i = 0; i < letras.length; i += passo) partes.push(letras.slice(i, i + passo).join(''));
  if (cfg.comNumero) partes.push(String(sortear(100)).padStart(2, '0'));
  return partes.join(cfg.blocos ? '-' : '');
};

export const bitsDoPronunciavel = (cfg: ConfigPronunciavel): number => {
  let bits = 0;
  for (let i = 0; i < cfg.tamanho; i++) {
    bits += Math.log2(i % 2 === 0 ? CONSOANTES.length : VOGAIS.length);
    if (cfg.misturarMaiusculas) bits += 1;
  }
  return bits + (cfg.comNumero ? Math.log2(100) : 0);
};
