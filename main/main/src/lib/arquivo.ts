// Baixa um texto como arquivo, sem enviar nada a servidor algum.
export const baixarArquivo = (nome: string, conteudo: string, tipo = 'text/plain') => {
  const url = URL.createObjectURL(new Blob([conteudo], { type: `${tipo};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const dataParaNome = (): string => new Date().toISOString().slice(0, 10);

let temporizador: number | undefined;

// Só dá para conferir o que está copiado se o navegador já liberou a leitura. Pedir a permissão agora,
// 30 s depois, sem ninguém ter clicado, só geraria um aviso estranho. Sem como conferir, limpa mesmo assim.
const aindaTemOTexto = async (texto: string): Promise<boolean> => {
  try {
    const permissao = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
    if (permissao.state !== 'granted') return true;
    return (await navigator.clipboard.readText()) === texto;
  } catch {
    return true;
  }
};

// Copia o texto e, se pedido, limpa a área de transferência depois de alguns segundos.
// Quando o navegador deixa conferir, não apaga se você já copiou outra coisa nesse meio tempo.
export const copiarTexto = async (texto: string, limparEmSegundos?: number) => {
  await navigator.clipboard.writeText(texto);
  window.clearTimeout(temporizador);
  if (limparEmSegundos) {
    temporizador = window.setTimeout(async () => {
      if (await aindaTemOTexto(texto)) navigator.clipboard.writeText('').catch(() => undefined);
    }, limparEmSegundos * 1000);
  }
};

export const SEGUNDOS_LIMPEZA = 30;
