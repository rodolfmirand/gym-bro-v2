// Geração de ids no cliente (ADR-0005): UUID v7 (RFC 9562), ordenável pelo instante de criação.

// Web Crypto existe no navegador e no Node 22; o pacote shared não carrega os tipos de DOM nem de Node.
declare const crypto: { getRandomValues<T extends ArrayBufferView>(array: T): T }

let ultimoMs = -1
let sequencia = 0

/**
 * Gera um UUID v7: 48 bits de milissegundos + 74 bits aleatórios.
 * Ids gerados no mesmo milissegundo continuam em ordem crescente (contador nos 12 bits de `rand_a`).
 */
export function novoId(agora: number = Date.now()): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)

  let ms = agora
  if (ms <= ultimoMs) {
    ms = ultimoMs
    sequencia += 1
    if (sequencia > 0xfff) {
      // Contador esgotado no mesmo milissegundo: avança o relógio lógico.
      ms += 1
      sequencia = 0
    }
  } else {
    sequencia = bytes[6]! & 0x07 // começa baixo para sobrar espaço no contador
  }
  ultimoMs = ms

  // 48 bits do instante (big-endian).
  bytes[0] = Math.floor(ms / 2 ** 40) & 0xff
  bytes[1] = Math.floor(ms / 2 ** 32) & 0xff
  bytes[2] = (ms >>> 24) & 0xff
  bytes[3] = (ms >>> 16) & 0xff
  bytes[4] = (ms >>> 8) & 0xff
  bytes[5] = ms & 0xff
  // Versão 7 + 12 bits de sequência.
  bytes[6] = 0x70 | ((sequencia >>> 8) & 0x0f)
  bytes[7] = sequencia & 0xff
  // Variante RFC (10xx).
  bytes[8] = (bytes[8]! & 0x3f) | 0x80

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

/** Id fixo de um exercício da biblioteca, igual em todos os aparelhos. */
export function idBiblioteca(slug: string): string {
  return `bib:${slug}`
}
