// Consulta o serviço Have I Been Pwned (Pwned Passwords) por k-anonimato:
// só os 5 primeiros caracteres do hash SHA-1 saem do navegador, nunca a senha.

const TEMPO_LIMITE_MS = 10_000;
// Cada linha válida da resposta é: 35 caracteres hexadecimais do resto do hash, ":" e a contagem.
const LINHA = /^([0-9A-F]{35}):(\d+)$/;

export type MotivoFalha = 'sem-suporte' | 'rede' | 'servico' | 'resposta';

export class FalhaConsulta extends Error {
  constructor(readonly motivo: MotivoFalha) {
    super(`Falha na consulta de vazamento: ${motivo}`);
  }
}

const sha1Hex = async (texto: string): Promise<string> => {
  const hash = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
};

// Quantas vezes a senha apareceu em vazamentos conhecidos (0 = não encontrada).
// Lança FalhaConsulta se não deu para saber; `sinal` cancela a consulta (a rejeição é um AbortError).
export const verificarVazamento = async (senha: string, sinal?: AbortSignal): Promise<number> => {
  // O navegador só libera o SHA-1 nativo em páginas seguras (HTTPS ou localhost).
  if (!globalThis.crypto?.subtle) throw new FalhaConsulta('sem-suporte');

  const hash = await sha1Hex(senha);
  const prefixo = hash.slice(0, 5);
  const sufixo = hash.slice(5);

  const controle = new AbortController();
  const cancelar = () => controle.abort();
  sinal?.addEventListener('abort', cancelar);
  if (sinal?.aborted) cancelar();
  const limite = window.setTimeout(cancelar, TEMPO_LIMITE_MS);

  try {
    let resposta: Response;
    try {
      resposta = await fetch(`https://api.pwnedpasswords.com/range/${prefixo}`, {
        // O padding enche a resposta com linhas falsas, para não revelar quantos hashes existem.
        headers: { 'Add-Padding': 'true' },
        signal: controle.signal,
        referrerPolicy: 'no-referrer',
        credentials: 'omit',
      });
    } catch (e) {
      if (sinal?.aborted) throw e; // cancelado por quem chamou
      throw new FalhaConsulta('rede'); // sem conexão, bloqueio ou tempo esgotado
    }
    if (!resposta.ok) throw new FalhaConsulta('servico');

    // Só vale como "não encontrada" uma resposta que tenha o formato do serviço. Uma página de
    // login de Wi-Fi ou de erro também responde 200, e isso não pode virar "senha limpa".
    const linhas = (await resposta.text()).split('\n').map((l) => l.trim());
    const validas = linhas.map((l) => LINHA.exec(l)).filter((m): m is RegExpExecArray => m !== null);
    if (validas.length === 0) throw new FalhaConsulta('resposta');

    const achada = validas.find((m) => m[1] === sufixo);
    return achada ? Number(achada[2]) : 0;
  } finally {
    window.clearTimeout(limite);
    sinal?.removeEventListener('abort', cancelar);
  }
};
