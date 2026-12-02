const formatadores = new Map<number, Intl.NumberFormat>()

/** Formata número no padrão pt-BR (vírgula decimal), com até `casas` casas decimais. */
export function formatarNumero(valor: number, casas = 2): string {
  let f = formatadores.get(casas)
  if (!f) {
    f = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: casas })
    formatadores.set(casas, f)
  }
  return f.format(valor)
}

/** Converte texto digitado (aceita vírgula ou ponto) em número; `null` se inválido ou vazio. */
export function lerNumero(texto: string): number | null {
  const limpo = texto.trim().replace(/\s/g, '').replace(',', '.')
  if (limpo === '' || limpo === '.' || limpo === '-') return null
  const n = Number(limpo)
  return Number.isFinite(n) ? n : null
}
