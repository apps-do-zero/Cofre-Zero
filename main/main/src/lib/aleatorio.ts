// Aleatoriedade criptográfica (crypto.getRandomValues), sem viés.

// Número aleatório uniforme em [0, max), sem viés (descarta valores que enviesariam o resto).
export const sortear = (max: number): number => {
  const limite = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limite);
  return buf[0] % max;
};

export const sortearDe = <T>(lista: readonly T[]): T => lista[sortear(lista.length)];

// Embaralha no próprio array (Fisher–Yates).
export const embaralhar = <T>(lista: T[]): T[] => {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = sortear(i + 1);
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
};

export const bytesAleatorios = (n: number): Uint8Array => crypto.getRandomValues(new Uint8Array(n));
