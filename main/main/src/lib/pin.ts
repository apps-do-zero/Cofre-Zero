import { sortear } from './aleatorio';
import { temSequencia } from './senha';

export const PIN_MIN = 4;
export const PIN_MAX = 12;

export interface ConfigPin {
  tamanho: number;
  evitarPadroes: boolean;
}

export const gerarPin = (cfg: ConfigPin): string => {
  let pin = '';
  // Com tamanho 4 a 12 sobram muitas combinações boas; 500 tentativas é folga de sobra.
  for (let t = 0; t < 500; t++) {
    pin = Array.from({ length: cfg.tamanho }, () => sortear(10)).join('');
    if (!cfg.evitarPadroes || !temSequencia(pin)) break;
  }
  return pin;
};

export const bitsDoPin = (cfg: ConfigPin): number => cfg.tamanho * Math.log2(10);
