import { useCallback, useEffect, useRef, useState } from 'react';
import { copiarTexto, SEGUNDOS_LIMPEZA } from './lib/arquivo';

const PREFIXO = 'cofre-zero:';
const EVENTO = 'cofre-zero:armazenado';

interface Mudanca {
  chave: string;
  texto: string;
}

// useState que lembra o valor no localStorage (preferências, predefinições).
// Todos os componentes que usam a mesma chave ficam sincronizados, sem precisar recarregar.
export const useArmazenado = <T>(chave: string, inicial: T) => {
  const [valor, setValor] = useState<T>(() => {
    try {
      const texto = localStorage.getItem(PREFIXO + chave);
      return texto === null ? inicial : (JSON.parse(texto) as T);
    } catch {
      return inicial;
    }
  });
  const texto = JSON.stringify(valor);
  const ultimo = useRef(texto);

  useEffect(() => {
    try {
      localStorage.setItem(PREFIXO + chave, texto);
    } catch {
      // Sem espaço ou armazenamento bloqueado: a preferência só vale nesta visita.
    }
    if (ultimo.current !== texto) {
      ultimo.current = texto;
      window.dispatchEvent(new CustomEvent<Mudanca>(EVENTO, { detail: { chave, texto } }));
    }
  }, [chave, texto]);

  useEffect(() => {
    const aoMudar = (e: Event) => {
      const { chave: c, texto: t } = (e as CustomEvent<Mudanca>).detail;
      if (c === chave && t !== ultimo.current) {
        ultimo.current = t;
        setValor(JSON.parse(t) as T);
      }
    };
    window.addEventListener(EVENTO, aoMudar);
    return () => window.removeEventListener(EVENTO, aoMudar);
  }, [chave]);

  return [valor, setValor] as const;
};

export const AVISO_FALHA_COPIA = 'Não foi possível copiar. Selecione o texto e use Ctrl+C.';

// Copia texto e lembra por 2 s qual botão foi usado (pela chave), para mostrar "Copiado".
// Se o navegador recusar, `falhou` fica verdadeiro por 5 s para a tela avisar.
export const useCopiar = (limpar: boolean) => {
  const [copiado, setCopiado] = useState<string | null>(null);
  const [falhou, setFalhou] = useState(false);
  const temporizador = useRef<number>();

  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  const copiar = useCallback(
    async (texto: string, chave: string) => {
      window.clearTimeout(temporizador.current);
      let espera = 2000;
      try {
        await copiarTexto(texto, limpar ? SEGUNDOS_LIMPEZA : undefined);
        setFalhou(false);
        setCopiado(chave);
      } catch {
        setCopiado(null);
        setFalhou(true);
        espera = 5000;
      }
      temporizador.current = window.setTimeout(() => {
        setCopiado(null);
        setFalhou(false);
      }, espera);
    },
    [limpar],
  );
  return { copiado, copiar, falhou };
};

// Atalho Ctrl+G, só enquanto a aba está ativa.
export const useAtalhoGerar = (ativo: boolean, gerar: () => void) => {
  useEffect(() => {
    if (!ativo) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        gerar();
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [ativo, gerar]);
};
