/** Minúsculas e sem acentos, para "agachamento bulgaro" achar "Agachamento búlgaro". */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}
