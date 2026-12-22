import { PALAVRAS } from '../palavras';
import { PALAVRAS_EN } from '../palavrasEn';
import { temSequencia } from './senha';

export const NIVEIS = [
  { rotulo: 'Fraca', cor: 'error.main' },
  { rotulo: 'Razoável', cor: 'warning.main' },
  { rotulo: 'Boa', cor: 'info.main' },
  { rotulo: 'Forte', cor: 'primary.main' },
] as const;

export const nivelDeBits = (bits: number): number => {
  if (bits < 40) return 1;
  if (bits < 60) return 2;
  if (bits < 90) return 3;
  return 4;
};

// Suposição: ataque offline com placa de vídeo, 10 bilhões de tentativas por segundo.
export const TENTATIVAS_POR_SEGUNDO = 1e10;

const plural = (n: number, singular: string, pluralForma: string) =>
  `${n.toLocaleString('pt-BR')} ${n === 1 ? singular : pluralForma}`;

// Tempo médio para acertar: metade do espaço de busca. O universo tem cerca de 14 bilhões de anos.
// Cada unidade só vale se o valor arredondado couber nela (evita "60 segundos" ou "24 horas").
export const tempoParaQuebrar = (bits: number): string => {
  const segundos = 2 ** (bits - 1) / TENTATIVAS_POR_SEGUNDO;
  if (segundos < 1) return 'menos de 1 segundo';
  if (Math.round(segundos) < 60) return plural(Math.round(segundos), 'segundo', 'segundos');
  const minutos = segundos / 60;
  if (Math.round(minutos) < 60) return plural(Math.round(minutos), 'minuto', 'minutos');
  const horas = minutos / 60;
  if (Math.round(horas) < 24) return plural(Math.round(horas), 'hora', 'horas');
  const dias = horas / 24;
  if (Math.round(dias) < 365) return plural(Math.round(dias), 'dia', 'dias');
  const anos = dias / 365;
  if (Math.round(anos) < 1e3) return plural(Math.round(anos), 'ano', 'anos');
  if (Math.round(anos / 1e3) < 1e3) return `${Math.round(anos / 1e3).toLocaleString('pt-BR')} mil anos`;
  if (Math.round(anos / 1e6) < 1e3) return plural(Math.round(anos / 1e6), 'milhão de anos', 'milhões de anos');
  if (anos < 1.4e10) return plural(Math.round(anos / 1e9), 'bilhão de anos', 'bilhões de anos');
  return 'mais que a idade do universo';
};

// Senhas que aparecem no topo de todas as listas de vazamento (só as mais óbvias).
const COMUNS = new Set([
  '123456', '1234567', '12345678', '123456789', '1234567890', '123123', '000000', '111111', '654321',
  '102030', '112233', '121212', '159753', '147258', 'abc123', 'abcd1234', 'qwerty', 'qwerty123',
  'qwertyuiop', 'asdfgh', 'asdfghjkl', 'zxcvbnm', 'senha', 'senha123', 'senha1234', 'minhasenha',
  'password', 'password1', 'passw0rd', 'p@ssw0rd', 'admin', 'admin123', 'root', 'letmein', 'welcome',
  'iloveyou', 'monkey', 'dragon', 'master', 'login', 'brasil', 'brasil123', 'flamengo', 'corinthians',
  'palmeiras', 'saopaulo', 'gremio', 'cruzeiro', 'vasco', 'amor', 'eutequero', 'deus', 'mudar123',
  'gabriel', 'felipe', 'rafael', 'larissa', 'princesa', 'chocolate', 'futebol', 'mariana', 'abc12345',
]);

export interface Avaliacao {
  bits: number;
  nivel: number;
  avisos: string[];
  comum: boolean;
}

// Palavras conhecidas (as mesmas das frases-senha, em português e inglês). Quem monta a senha com
// elas não escolhe letra por letra: escolhe palavras de uma lista curta, o que vale bem menos bits.
const DICIONARIO = new Set([...PALAVRAS, ...PALAVRAS_EN].filter((p) => p.length >= 3));
const BITS_PALAVRA = Math.log2(DICIONARIO.size);
const PALAVRA_MAX = Math.max(...Array.from(DICIONARIO, (p) => p.length));

// Menor custo, em bits, de escrever o texto como uma mistura de palavras do dicionário
// (BITS_PALAVRA cada, mais 1 bit se tiver inicial maiúscula) e de caracteres soltos (`bitsPorChar` cada).
const bitsComoPalavras = (caracteres: string[], bitsPorChar: number): { bits: number; palavras: number } => {
  const n = caracteres.length;
  const minusculas = caracteres.map((c) => c.toLowerCase());
  const custo = new Array<number>(n + 1).fill(Infinity);
  const palavras = new Array<number>(n + 1).fill(0);
  custo[0] = 0;
  for (let i = 1; i <= n; i++) {
    custo[i] = custo[i - 1] + bitsPorChar;
    palavras[i] = palavras[i - 1];
    for (let len = 3; len <= Math.min(PALAVRA_MAX, i); len++) {
      if (!DICIONARIO.has(minusculas.slice(i - len, i).join(''))) continue;
      const trecho = caracteres.slice(i - len, i);
      const minuscula = trecho.every((c, k) => c === minusculas[i - len + k]);
      const inicial = trecho[0] !== minusculas[i - len] && trecho.slice(1).every((c, k) => c === minusculas[i - len + 1 + k]);
      const tudo = trecho.every((c, k) => c !== minusculas[i - len + k] || c === c.toUpperCase());
      const extra = minuscula ? 0 : inicial || tudo ? 1 : len; // maiúsculas misturadas custam 1 bit por letra
      const c = custo[i - len] + BITS_PALAVRA + extra;
      if (c < custo[i]) {
        custo[i] = c;
        palavras[i] = palavras[i - len] + 1;
      }
    }
  }
  return { bits: custo[n], palavras: palavras[n] };
};

// Estima a força de uma senha que já existe. É uma estimativa: supõe caracteres sorteados ao acaso,
// com descontos para repetições, sequências, senhas muito comuns e senhas feitas de palavras conhecidas.
export const avaliarSenha = (senha: string): Avaliacao => {
  const caracteres = Array.from(senha);
  const tamanho = caracteres.length;
  if (tamanho === 0) return { bits: 0, nivel: 1, avisos: [], comum: false };

  const temMinuscula = /[a-z]/.test(senha);
  const temMaiuscula = /[A-Z]/.test(senha);
  const temNumero = /[0-9]/.test(senha);
  const temSimbolo = /[^A-Za-z0-9]/.test(senha);
  const universo =
    (temMinuscula ? 26 : 0) + (temMaiuscula ? 26 : 0) + (temNumero ? 10 : 0) + (temSimbolo ? 33 : 0);
  const bitsPorChar = Math.log2(Math.max(2, universo));

  // Caracteres que repetem o anterior ou continuam uma sequência valem pouco.
  let fracos = 0;
  for (let i = 1; i < tamanho; i++) {
    const diferenca = caracteres[i].toLowerCase().charCodeAt(0) - caracteres[i - 1].toLowerCase().charCodeAt(0);
    if (Math.abs(diferenca) <= 1) fracos++;
  }
  const comprimentoUtil = Math.max(1, tamanho - fracos * 0.75);

  const somenteLetras = senha.toLowerCase().replace(/[^a-z]/g, '');
  const comum = COMUNS.has(senha.toLowerCase()) || (somenteLetras.length >= 4 && COMUNS.has(somenteLetras));

  const aleatorio = comprimentoUtil * bitsPorChar;
  const comoPalavras = bitsComoPalavras(caracteres, bitsPorChar);
  const feitaDePalavras = comoPalavras.palavras > 0 && comoPalavras.bits < aleatorio;
  let bits = feitaDePalavras ? comoPalavras.bits : aleatorio;
  if (comum) bits = Math.min(bits, 12);

  const avisos: string[] = [];
  if (comum) avisos.push('Está entre as senhas mais usadas. Troque por outra.');
  if (tamanho < 12) avisos.push('Use 12 ou mais caracteres.');
  if (/^[0-9]+$/.test(senha)) avisos.push('Só tem números. Misture letras e símbolos.');
  else if (/^[A-Za-z]+$/.test(senha)) avisos.push('Só tem letras. Inclua números ou símbolos.');
  if (new Set(caracteres).size < tamanho * 0.6) avisos.push('Há muitos caracteres repetidos.');
  if (temSequencia(senha)) avisos.push('Contém sequências como abc, 123 ou aaa.');
  if (feitaDePalavras && bits < 60) {
    avisos.push('Parece feita de palavras comuns. Use 6 ou mais palavras sorteadas ao acaso.');
  }

  return { bits, nivel: nivelDeBits(bits), avisos, comum };
};
