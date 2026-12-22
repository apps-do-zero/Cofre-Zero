import { bitsDaFrase, ConfigFrase, gerarFrase } from './frase';
import { bitsDoPin, ConfigPin, gerarPin } from './pin';
import { bitsDoPronunciavel, ConfigPronunciavel, gerarPronunciavel } from './pronunciavel';
import {
  calcularBits,
  ConfigSenha,
  gerarSenha,
  montarPools,
  SIMBOLOS_PADRAO,
  validarSenha,
} from './senha';

export const TIPOS = {
  senha: 'Senha',
  frase: 'Frase-senha',
  pronunciavel: 'Pronunciável',
  pin: 'PIN',
} as const;
export type Tipo = keyof typeof TIPOS;

export const QUANTIDADES = [1, 5, 10, 20] as const;

export interface EstadoGerador {
  tipo: Tipo;
  quantidade: number;
  senha: ConfigSenha;
  frase: ConfigFrase;
  pron: ConfigPronunciavel;
  pin: ConfigPin;
}

export const PADRAO: EstadoGerador = {
  tipo: 'senha',
  quantidade: 1,
  senha: {
    tamanho: 16,
    grupos: { maiusculas: true, minusculas: true, numeros: true, simbolos: true },
    minimos: { maiusculas: 1, minusculas: 1, numeros: 1, simbolos: 1 },
    evitarAmbiguos: false,
    semRepetidos: false,
    semSequencias: false,
    comecarComLetra: false,
    terminarCom: 'qualquer',
    excluir: '',
    simbolos: SIMBOLOS_PADRAO,
  },
  frase: { palavras: 6, separador: 'hifen', capitalizar: false, numero: 'nenhum', idioma: 'pt' },
  pron: { tamanho: 16, blocos: true, misturarMaiusculas: false, comNumero: false },
  pin: { tamanho: 6, evitarPadroes: true },
};

// Junta um estado salvo (talvez de uma versão antiga) com o padrão, seção por seção.
export const mesclar = (salvo: Partial<EstadoGerador>): EstadoGerador => ({
  ...PADRAO,
  ...salvo,
  senha: {
    ...PADRAO.senha,
    ...salvo.senha,
    grupos: { ...PADRAO.senha.grupos, ...salvo.senha?.grupos },
    minimos: { ...PADRAO.senha.minimos, ...salvo.senha?.minimos },
  },
  frase: { ...PADRAO.frase, ...salvo.frase },
  pron: { ...PADRAO.pron, ...salvo.pron },
  pin: { ...PADRAO.pin, ...salvo.pin },
});

export interface Predefinicao {
  id: string;
  nome: string;
  descricao: string;
  estado: EstadoGerador;
}

// Padrões para sites e usos comuns.
export const PREDEFINICOES: Predefinicao[] = [
  {
    id: 'site',
    nome: 'Site comum',
    descricao: '16 caracteres com letras, números e símbolos.',
    estado: PADRAO,
  },
  {
    id: 'banco',
    nome: 'Banco',
    descricao: '12 caracteres, só letras e números, sem ambíguos. Bancos costumam recusar símbolos.',
    estado: mesclar({
      senha: {
        ...PADRAO.senha,
        tamanho: 12,
        grupos: { maiusculas: true, minusculas: true, numeros: true, simbolos: false },
        evitarAmbiguos: true,
        comecarComLetra: true,
      },
    }),
  },
  {
    id: 'celular',
    nome: 'Celular',
    descricao: '14 caracteres, sem ambíguos e com poucos símbolos, fáceis no teclado do celular.',
    estado: mesclar({
      senha: { ...PADRAO.senha, tamanho: 14, evitarAmbiguos: true, simbolos: '!@#$%&*?' },
    }),
  },
  {
    id: 'wifi',
    nome: 'Wi-Fi',
    descricao: '16 letras em blocos, fáceis de ditar para quem está ao lado.',
    estado: mesclar({
      tipo: 'pronunciavel',
      pron: { tamanho: 16, blocos: true, misturarMaiusculas: false, comNumero: true },
    }),
  },
  {
    id: 'mestra',
    nome: 'Senha mestra',
    descricao: 'Frase de 6 palavras com iniciais maiúsculas. Fácil de lembrar e longa.',
    estado: mesclar({
      tipo: 'frase',
      frase: { ...PADRAO.frase, capitalizar: true, numero: 'fim' },
    }),
  },
  {
    id: 'pin',
    nome: 'PIN de 6 dígitos',
    descricao: 'Para celular e cartão, sem sequências como 123456 ou 000000.',
    estado: mesclar({ tipo: 'pin', pin: { tamanho: 6, evitarPadroes: true } }),
  },
];

export interface Analise {
  erro: string | null;
  bits: number;
}

// Confere as opções e calcula a entropia de cada senha que elas geram.
export const analisar = (est: EstadoGerador): Analise => {
  switch (est.tipo) {
    case 'senha': {
      const pools = montarPools(est.senha);
      const erro = validarSenha(est.senha, pools);
      return { erro, bits: erro ? 0 : calcularBits(est.senha, pools) };
    }
    case 'frase':
      return { erro: null, bits: bitsDaFrase(est.frase) };
    case 'pronunciavel':
      return { erro: null, bits: bitsDoPronunciavel(est.pron) };
    case 'pin':
      return { erro: null, bits: bitsDoPin(est.pin) };
  }
};

export interface Resultado {
  senhas: string[];
  erro: string | null;
}

export const gerarVarias = (est: EstadoGerador): Resultado => {
  const { erro } = analisar(est);
  if (erro) return { senhas: [], erro };

  const senhas: string[] = [];
  const pools = est.tipo === 'senha' ? montarPools(est.senha) : null;
  for (let i = 0; i < est.quantidade; i++) {
    let s: string | null;
    switch (est.tipo) {
      case 'senha':
        s = gerarSenha(est.senha, pools!);
        break;
      case 'frase':
        s = gerarFrase(est.frase);
        break;
      case 'pronunciavel':
        s = gerarPronunciavel(est.pron);
        break;
      case 'pin':
        s = gerarPin(est.pin);
        break;
    }
    if (s === null) {
      return {
        senhas: [],
        erro: 'Não foi possível cumprir todas as regras ao mesmo tempo. Desmarque alguma delas.',
      };
    }
    senhas.push(s);
  }
  return { senhas, erro: null };
};
