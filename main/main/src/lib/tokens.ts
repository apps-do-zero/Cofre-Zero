import { bytesAleatorios, sortear } from './aleatorio';

export const TIPOS_TOKEN = {
  hex: 'Hexadecimal',
  base64: 'Base64',
  uuid: 'UUID',
  api: 'Chave de API',
} as const;
export type TipoToken = keyof typeof TIPOS_TOKEN;

export const BYTES_OPCOES = [16, 24, 32, 48, 64] as const;
const BASE62 = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789');

export const API_MIN = 24;
export const API_MAX = 64;

export interface ConfigToken {
  tipo: TipoToken;
  bytes: number;
  maiusculas: boolean; // hex em maiúsculas
  urlSegura: boolean; // base64 sem + / =
  prefixo: string; // chave de API
  tamanhoApi: number;
  quantidade: number;
}

export const TOKEN_PADRAO: ConfigToken = {
  tipo: 'hex',
  bytes: 32,
  maiusculas: false,
  urlSegura: true,
  prefixo: 'sk_',
  tamanhoApi: 40,
  quantidade: 1,
};

const paraHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const paraBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

const uuidV4 = (): string => {
  const b = bytesAleatorios(16);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = paraHex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

export const gerarToken = (cfg: ConfigToken): string => {
  switch (cfg.tipo) {
    case 'hex': {
      const hex = paraHex(bytesAleatorios(cfg.bytes));
      return cfg.maiusculas ? hex.toUpperCase() : hex;
    }
    case 'base64': {
      const b64 = paraBase64(bytesAleatorios(cfg.bytes));
      return cfg.urlSegura ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
    }
    case 'uuid':
      return uuidV4();
    case 'api':
      return cfg.prefixo + Array.from({ length: cfg.tamanhoApi }, () => BASE62[sortear(62)]).join('');
  }
};

export const bitsDoToken = (cfg: ConfigToken): number => {
  switch (cfg.tipo) {
    case 'hex':
    case 'base64':
      return cfg.bytes * 8;
    case 'uuid':
      return 122; // 128 bits, menos 6 fixos da versão e da variante
    case 'api':
      return cfg.tamanhoApi * Math.log2(62);
  }
};
