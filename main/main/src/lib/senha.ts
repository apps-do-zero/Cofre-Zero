import { embaralhar, sortear } from './aleatorio';

export const TAMANHO_MIN = 8;
export const TAMANHO_MAX = 64;

export const GRUPOS = {
  maiusculas: { rotulo: 'Letras maiúsculas', exemplo: 'A–Z', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  minusculas: { rotulo: 'Letras minúsculas', exemplo: 'a–z', chars: 'abcdefghijklmnopqrstuvwxyz' },
  numeros: { rotulo: 'Números', exemplo: '0–9', chars: '0123456789' },
  simbolos: { rotulo: 'Símbolos', exemplo: '! @ # $ %', chars: '!@#$%&*()-_=+[]{};:,.?/' },
} as const;

export type Grupo = keyof typeof GRUPOS;
export const ORDEM = Object.keys(GRUPOS) as Grupo[];
export const AMBIGUOS = 'O0Il1|';
export const SIMBOLOS_PADRAO: string = GRUPOS.simbolos.chars;

export type TerminarCom = 'qualquer' | 'letra' | 'numero';

export interface ConfigSenha {
  tamanho: number;
  grupos: Record<Grupo, boolean>;
  minimos: Record<Grupo, number>;
  evitarAmbiguos: boolean;
  semRepetidos: boolean;
  semSequencias: boolean;
  comecarComLetra: boolean;
  terminarCom: TerminarCom;
  excluir: string;
  simbolos: string;
}

export type Pools = Record<Grupo, string[]>;

const semEspacos = (c: string) => c.trim() !== '';

// Três caracteres seguidos iguais (aaa) ou em sequência (abc, 321), sem diferenciar maiúsculas.
export const temSequencia = (texto: string): boolean => {
  const s = texto.toLowerCase();
  for (let i = 0; i + 2 < s.length; i++) {
    const a = s.charCodeAt(i);
    const b = s.charCodeAt(i + 1);
    const c = s.charCodeAt(i + 2);
    if ((b - a === 1 && c - b === 1) || (a - b === 1 && b - c === 1) || (a === b && b === c)) {
      return true;
    }
  }
  return false;
};

// Caracteres disponíveis em cada grupo, já sem os excluídos, ambíguos e repetidos entre grupos.
export const montarPools = (cfg: ConfigSenha): Pools => {
  const proibidos = new Set(Array.from(cfg.excluir));
  if (cfg.evitarAmbiguos) Array.from(AMBIGUOS).forEach((c) => proibidos.add(c));
  const vistos = new Set<string>();
  const pools: Pools = { maiusculas: [], minusculas: [], numeros: [], simbolos: [] };
  ORDEM.filter((g) => cfg.grupos[g]).forEach((g) => {
    const base = Array.from(g === 'simbolos' ? cfg.simbolos : GRUPOS[g].chars);
    base.filter(semEspacos).forEach((c) => {
      if (proibidos.has(c) || vistos.has(c)) return;
      vistos.add(c);
      pools[g].push(c);
    });
  });
  return pools;
};

// Quantos caracteres de cada grupo a senha precisa ter, no mínimo.
export const minimoDe = (g: Grupo, cfg: ConfigSenha): number => Math.max(1, cfg.minimos[g]);

// Devolve a mensagem que explica por que não dá para gerar, ou null se está tudo certo.
export const validarSenha = (cfg: ConfigSenha, pools: Pools): string | null => {
  const ativos = ORDEM.filter((g) => cfg.grupos[g]);
  if (ativos.length === 0) return 'Marque ao menos um tipo de caractere para gerar a senha.';

  for (const g of ativos) {
    if (pools[g].length === 0) {
      return g === 'simbolos'
        ? 'Nenhum símbolo disponível. Informe ao menos um em "Símbolos permitidos" ou desmarque Símbolos.'
        : `Nenhum caractere sobrou em "${GRUPOS[g].rotulo}". Revise os caracteres excluídos.`;
    }
  }

  const temLetra = cfg.grupos.maiusculas || cfg.grupos.minusculas;
  if (cfg.comecarComLetra && !temLetra) {
    return 'Para começar com letra, marque Letras maiúsculas ou Letras minúsculas.';
  }
  if (cfg.terminarCom === 'letra' && !temLetra) {
    return 'Para terminar com letra, marque Letras maiúsculas ou Letras minúsculas.';
  }
  if (cfg.terminarCom === 'numero' && !cfg.grupos.numeros) {
    return 'Para terminar com número, marque Números.';
  }

  const somaMinimos = ativos.reduce((soma, g) => soma + minimoDe(g, cfg), 0);
  if (somaMinimos > cfg.tamanho) {
    return `Os mínimos pedem ${somaMinimos} caracteres, mais que o tamanho ${cfg.tamanho}. Aumente o tamanho ou reduza os mínimos.`;
  }

  if (cfg.semRepetidos) {
    for (const g of ativos) {
      if (minimoDe(g, cfg) > pools[g].length) {
        return `Sem repetição, "${GRUPOS[g].rotulo}" tem só ${pools[g].length} caracteres distintos. Reduza o mínimo.`;
      }
    }
    const total = ativos.reduce((soma, g) => soma + pools[g].length, 0);
    if (total < cfg.tamanho) {
      return `Sem repetição, só há ${total} caracteres distintos. Reduza o tamanho ou desmarque "Sem caracteres repetidos".`;
    }
  }

  return null;
};

const remover = (lista: string[], c: string) => {
  const i = lista.indexOf(c);
  if (i >= 0) lista.splice(i, 1);
};

const trocar = (lista: string[], i: number, j: number) => {
  [lista[i], lista[j]] = [lista[j], lista[i]];
};

// Uma tentativa de gerar. Devolve null quando o resultado não cumpre as regras de posição ou sequência.
const tentar = (cfg: ConfigSenha, pools: Pools): string | null => {
  const ativos = ORDEM.filter((g) => cfg.grupos[g]);
  const grupos: Pools = {
    maiusculas: [...pools.maiusculas],
    minusculas: [...pools.minusculas],
    numeros: [...pools.numeros],
    simbolos: [...pools.simbolos],
  };
  const uniao = ativos.flatMap((g) => grupos[g]);
  const chars: string[] = [];

  // Garante o mínimo de cada grupo marcado.
  ativos.forEach((g) => {
    for (let i = 0; i < minimoDe(g, cfg); i++) {
      const c = grupos[g][sortear(grupos[g].length)];
      chars.push(c);
      if (cfg.semRepetidos) {
        remover(grupos[g], c);
        remover(uniao, c);
      }
    }
  });

  // Completa com caracteres de qualquer grupo marcado.
  while (chars.length < cfg.tamanho) {
    const c = uniao[sortear(uniao.length)];
    chars.push(c);
    if (cfg.semRepetidos) remover(uniao, c);
  }

  embaralhar(chars);

  const letras = new Set([...pools.maiusculas, ...pools.minusculas]);
  const numeros = new Set(pools.numeros);
  const ultimo = chars.length - 1;

  // Leva uma letra (sorteada entre as que existem) para a primeira posição.
  if (cfg.comecarComLetra) {
    const candidatos = chars.map((c, i) => (letras.has(c) ? i : -1)).filter((i) => i >= 0);
    if (candidatos.length === 0) return null;
    trocar(chars, 0, candidatos[sortear(candidatos.length)]);
  }

  // Leva uma letra ou um número para a última posição, sem desfazer a primeira.
  if (cfg.terminarCom !== 'qualquer') {
    const alvo = cfg.terminarCom === 'letra' ? letras : numeros;
    if (!alvo.has(chars[ultimo])) {
      const inicio = cfg.comecarComLetra ? 1 : 0;
      const candidatos: number[] = [];
      for (let i = inicio; i < ultimo; i++) if (alvo.has(chars[i])) candidatos.push(i);
      if (candidatos.length === 0) return null;
      trocar(chars, ultimo, candidatos[sortear(candidatos.length)]);
    }
  }

  const senha = chars.join('');
  if (cfg.semSequencias && temSequencia(senha)) return null;
  return senha;
};

// Tenta várias vezes; devolve null só se as regras forem impossíveis de cumprir juntas.
export const gerarSenha = (cfg: ConfigSenha, pools: Pools): string | null => {
  for (let i = 0; i < 500; i++) {
    const senha = tentar(cfg, pools);
    if (senha !== null) return senha;
  }
  return null;
};

// Quantas senhas diferentes as regras permitem. Cada grupo vira um polinômio exponencial: o coeficiente
// de x^c/c! é o número de jeitos de escolher c caracteres do grupo (s^c com repetição, s·(s-1)·… sem).
// O produto dos polinômios, vezes L!, conta as senhas de tamanho L que respeitam todos os mínimos.
interface GrupoContagem {
  s: number; // caracteres disponíveis
  min: number; // mínimo exigido
}

const contarSenhas = (grupos: GrupoContagem[], tamanho: number, semRepetidos: boolean): number => {
  if (tamanho < 0) return 0;
  let poli: number[] = [1];
  grupos.forEach(({ s, min }) => {
    const grupo: number[] = [];
    let arranjos = 1;
    let fatorial = 1;
    for (let c = 0; c <= tamanho; c++) {
      if (c > 0) {
        arranjos *= semRepetidos ? Math.max(0, s - c + 1) : Math.max(0, s);
        fatorial *= c;
      }
      grupo.push(c >= min ? arranjos / fatorial : 0);
    }
    const prox: number[] = new Array(tamanho + 1).fill(0);
    poli.forEach((a, i) => {
      if (a === 0) return;
      grupo.forEach((b, j) => {
        if (i + j <= tamanho) prox[i + j] += a * b;
      });
    });
    poli = prox;
  });
  let fatorialL = 1;
  for (let i = 2; i <= tamanho; i++) fatorialL *= i;
  return poli[tamanho] * fatorialL;
};

const ehLetra = (g: Grupo) => g === 'maiusculas' || g === 'minusculas';

// Entropia da senha em bits: quanto maior, mais tentativas um atacante precisa fazer.
// Conta só as senhas que as regras permitem: mínimos por grupo, "sem repetidos", "começar com letra" e
// "terminar com". É um teto: o gerador não sorteia todas as senhas válidas com a mesma chance, e
// "sem sequências" tira só uma fração mínima das possibilidades.
export const calcularBits = (cfg: ConfigSenha, pools: Pools): number => {
  const base = ORDEM.filter((g) => cfg.grupos[g]).map((g) => ({ g, s: pools[g].length, min: minimoDe(g, cfg) }));
  if (base.reduce((soma, x) => soma + x.s, 0) < 2) return 0;

  const primeiros = cfg.comecarComLetra ? base.filter((x) => ehLetra(x.g)) : base;
  const ultimos =
    cfg.terminarCom === 'letra'
      ? base.filter((x) => ehLetra(x.g))
      : cfg.terminarCom === 'numero'
        ? base.filter((x) => x.g === 'numeros')
        : base;

  // Fixa o grupo do primeiro e do último caractere e conta o miolo; a soma cobre todos os casos.
  let total = 0;
  primeiros.forEach((p) =>
    ultimos.forEach((u) => {
      const miolo = base.map((x) => {
        const usos = (x === p ? 1 : 0) + (x === u ? 1 : 0);
        return { s: x.s - (cfg.semRepetidos ? usos : 0), min: Math.max(0, x.min - usos) };
      });
      const escolhas = p.s * (u.s - (cfg.semRepetidos && p === u ? 1 : 0));
      total += escolhas * contarSenhas(miolo, cfg.tamanho - 2, cfg.semRepetidos);
    }),
  );
  return total > 1 ? Math.log2(total) : 0;
};
