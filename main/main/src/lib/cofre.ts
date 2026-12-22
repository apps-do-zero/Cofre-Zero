// Cofre local: tudo é criptografado no navegador com a senha mestra e guardado no localStorage.
// Chave: PBKDF2-SHA256 (600 mil rodadas) -> AES-GCM de 256 bits. Nada sai do aparelho.

export const CHAVE_ARMAZENAMENTO = 'cofre-zero:cofre';
const ITERACOES = 600_000;
const VERSAO = 1;

export interface Item {
  id: string;
  tipo: 'senha' | 'nota';
  titulo: string;
  site: string;
  usuario: string;
  senha: string;
  nota: string;
  atualizado: number;
}

// O que fica salvo: só dados cifrados e o que é preciso para derivar a chave de novo.
interface Armazenado {
  versao: number;
  sal: string;
  iteracoes: number;
  iv: string;
  dados: string;
}

export interface Sessao {
  chave: CryptoKey;
  sal: Uint8Array;
  iteracoes: number;
  // IV da última gravação feita por esta sessão. Se o que está salvo for outro, alguém mexeu no
  // cofre (outra aba, por exemplo) e gravar por cima apagaria o trabalho dessa pessoa.
  ultimoIv: string;
}

export class SenhaMestraErrada extends Error {
  constructor() {
    super('Senha mestra incorreta.');
  }
}

export class BackupInvalido extends Error {
  constructor() {
    super('Este arquivo não é um backup válido do Cofre Zero.');
  }
}

export class CofreJaExiste extends Error {
  constructor() {
    super('Já existe um cofre neste navegador, talvez criado em outra aba. Abra-o com a senha mestra.');
  }
}

export class CofreAlterado extends Error {
  constructor() {
    super('O cofre foi alterado ou apagado em outra aba, então nada foi salvo. Abra o cofre de novo.');
  }
}

const paraBase64 = (bytes: Uint8Array): string => {
  let texto = '';
  bytes.forEach((b) => (texto += String.fromCharCode(b)));
  return btoa(texto);
};

const deBase64 = (texto: string): Uint8Array => Uint8Array.from(atob(texto), (c) => c.charCodeAt(0));

const derivarChave = async (senhaMestra: string, sal: Uint8Array, iteracoes: number) => {
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(senhaMestra.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sal, iterations: iteracoes, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
};

const cifrar = async (sessao: Sessao, itens: Item[]): Promise<Armazenado> => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const dados = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    sessao.chave,
    new TextEncoder().encode(JSON.stringify(itens)),
  );
  return {
    versao: VERSAO,
    sal: paraBase64(sessao.sal),
    iteracoes: sessao.iteracoes,
    iv: paraBase64(iv),
    dados: paraBase64(new Uint8Array(dados)),
  };
};

const validar = (valor: unknown): Armazenado => {
  const v = valor as Partial<Armazenado> | null;
  if (
    !v ||
    v.versao !== VERSAO ||
    typeof v.sal !== 'string' ||
    typeof v.iv !== 'string' ||
    typeof v.dados !== 'string' ||
    !Number.isInteger(v.iteracoes) ||
    (v.iteracoes as number) < 100_000 ||
    (v.iteracoes as number) > 10_000_000
  ) {
    throw new BackupInvalido();
  }
  return v as Armazenado;
};

const lerTexto = (): string | null => {
  try {
    return localStorage.getItem(CHAVE_ARMAZENAMENTO);
  } catch {
    return null; // armazenamento bloqueado
  }
};

// Devolve o cofre salvo, null se não há nenhum, ou lança BackupInvalido se há algo ilegível.
const lerArmazenado = (): Armazenado | null => {
  const texto = lerTexto();
  if (texto === null) return null;
  try {
    return validar(JSON.parse(texto));
  } catch {
    throw new BackupInvalido();
  }
};

// Basta existir algo salvo: um cofre ilegível ou de versão nova não pode ser tratado como "sem cofre",
// senão o app oferece criar outro e apaga o que estava lá.
export const existeCofre = (): boolean => lerTexto() !== null;

export const novoId = (): string => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

// Cria uma sessão nova (sal novo) com a senha mestra dada.
const criarSessao = async (senhaMestra: string): Promise<Sessao> => {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const chave = await derivarChave(senhaMestra, sal, ITERACOES);
  return { chave, sal, iteracoes: ITERACOES, ultimoIv: '' };
};

// Confere se o que está salvo ainda é a última gravação desta sessão.
const conferir = (sessao: Sessao) => {
  let guardado: Armazenado | null = null;
  try {
    guardado = lerArmazenado();
  } catch {
    guardado = null;
  }
  if (!guardado || guardado.iv !== sessao.ultimoIv) throw new CofreAlterado();
};

// Cifra e grava. A conferência vem logo antes da gravação, sem nada assíncrono no meio.
// `anterior` é a sessão cujo cofre será substituído (troca de senha mestra).
const gravar = async (sessao: Sessao, itens: Item[], anterior?: Sessao | 'novo') => {
  const armazenado = await cifrar(sessao, itens);
  if (anterior !== 'novo') conferir(anterior ?? sessao);
  localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(armazenado));
  sessao.ultimoIv = armazenado.iv;
};

export const salvarItens = (sessao: Sessao, itens: Item[]) => gravar(sessao, itens);

export const criarCofre = async (senhaMestra: string): Promise<Sessao> => {
  if (existeCofre()) throw new CofreJaExiste();
  const sessao = await criarSessao(senhaMestra);
  await gravar(sessao, [], 'novo');
  return sessao;
};

export const abrirCofre = async (senhaMestra: string): Promise<{ sessao: Sessao; itens: Item[] }> => {
  const guardado = lerArmazenado();
  if (!guardado) throw new BackupInvalido();

  let sal: Uint8Array, iv: Uint8Array, dados: Uint8Array;
  try {
    sal = deBase64(guardado.sal);
    iv = deBase64(guardado.iv);
    dados = deBase64(guardado.dados);
  } catch {
    throw new BackupInvalido();
  }
  if (sal.length < 8 || iv.length !== 12) throw new BackupInvalido();

  const chave = await derivarChave(senhaMestra, sal, guardado.iteracoes);
  let aberto: ArrayBuffer;
  try {
    aberto = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, chave, dados);
  } catch {
    throw new SenhaMestraErrada(); // o AES-GCM não distingue senha errada de dados alterados
  }
  let itens: Item[];
  try {
    itens = JSON.parse(new TextDecoder().decode(aberto)) as Item[];
    if (!Array.isArray(itens)) throw new Error();
  } catch {
    throw new BackupInvalido();
  }
  return { sessao: { chave, sal, iteracoes: guardado.iteracoes, ultimoIv: guardado.iv }, itens };
};

// Troca a senha mestra: deriva uma chave nova e cifra tudo de novo.
export const trocarSenhaMestra = async (novaSenha: string, itens: Item[], atual: Sessao): Promise<Sessao> => {
  const sessao = await criarSessao(novaSenha);
  await gravar(sessao, itens, atual);
  return sessao;
};

export const apagarCofre = () => localStorage.removeItem(CHAVE_ARMAZENAMENTO);

// Avisa quando OUTRA aba cria, altera, restaura ou apaga o cofre (a própria aba não recebe este evento).
export const ouvirCofre = (aoMudar: () => void): (() => void) => {
  const ouvinte = (e: StorageEvent) => {
    if (e.key === CHAVE_ARMAZENAMENTO || e.key === null) aoMudar();
  };
  window.addEventListener('storage', ouvinte);
  return () => window.removeEventListener('storage', ouvinte);
};

// Texto do arquivo de backup (já cifrado).
export const lerBackup = (): string | null => lerTexto();

// Troca o cofre atual pelo do arquivo. Só valida o formato; a senha mestra confere ao abrir.
export const restaurarBackup = (texto: string) => {
  let valor: unknown;
  try {
    valor = JSON.parse(texto);
  } catch {
    throw new BackupInvalido();
  }
  localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(validar(valor)));
};
