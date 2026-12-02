/** Endereço da estrutura de um programa; `semana` é 1, 2, 3… */
export function caminhoPrograma(id: string, semana?: number): string {
  return `/fichas/${encodeURIComponent(id)}${semana ? `?semana=${semana}` : ''}`
}

/** "4 semanas", "1 semana". */
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`
