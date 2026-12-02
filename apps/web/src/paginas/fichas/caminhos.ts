/** Endereço da estrutura de um programa; `semana` é 1, 2, 3… */
export function caminhoPrograma(id: string, semana?: number): string {
  return `/fichas/${encodeURIComponent(id)}${semana ? `?semana=${semana}` : ''}`
}

/** Editor de um dia de treino (S2.2). */
export function caminhoDia(programaId: string, diaId: string): string {
  return `/fichas/${encodeURIComponent(programaId)}/dia/${encodeURIComponent(diaId)}`
}

/** Prescrição de um exercício do dia (S2.3). */
export function caminhoPrescricao(programaId: string, diaId: string, prescritoId: string): string {
  return `${caminhoDia(programaId, diaId)}/exercicio/${encodeURIComponent(prescritoId)}`
}

/** "4 semanas", "1 semana". */
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

/** "1, 2 e 4". */
export function juntar(itens: string[]): string {
  return itens.length <= 1 ? (itens[0] ?? '') : `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`
}
