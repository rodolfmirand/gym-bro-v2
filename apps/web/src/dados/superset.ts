// Grupos de superset de um dia de treino (ADR-0029): exercícios vizinhos com o mesmo `grupoSuperset`.

export type ItemGrupo = { grupoSuperset: string | null }

/** Letra do grupo: A, B, C… */
export const letraGrupo = (n: number) => String.fromCharCode(65 + (n % 26))

/**
 * Grupo de cada item, na ordem da lista, depois de arrumar: só vale grupo de 2 ou mais vizinhos, e as letras são
 * refeitas em ordem (A, B, C…). Um exercício que ficou sozinho (ex.: depois de reordenar) sai do grupo.
 */
export function normalizarGrupos(itens: ItemGrupo[]): (string | null)[] {
  const grupos: (string | null)[] = itens.map(() => null)
  let proxima = 0
  let i = 0
  while (i < itens.length) {
    const grupo = itens[i]?.grupoSuperset ?? null
    let fim = i + 1
    if (grupo !== null) while (fim < itens.length && itens[fim]?.grupoSuperset === grupo) fim++
    if (grupo !== null && fim - i >= 2) {
      const letra = letraGrupo(proxima++)
      for (let k = i; k < fim; k++) grupos[k] = letra
    }
    i = fim
  }
  return grupos
}

/** Junta o item `indice` com o seguinte; se um deles já está num grupo, o outro entra nele (e grupos se fundem). */
export function juntarComProximo(itens: ItemGrupo[], indice: number): (string | null)[] {
  const a = itens[indice]
  const b = itens[indice + 1]
  if (!a || !b) return normalizarGrupos(itens)
  const destino = a.grupoSuperset ?? b.grupoSuperset ?? '\u0000novo'
  const antigos = new Set([a.grupoSuperset, b.grupoSuperset].filter((g) => g !== null))
  const copia = itens.map((item, k) => ({
    grupoSuperset:
      k === indice ||
      k === indice + 1 ||
      (item.grupoSuperset !== null && antigos.has(item.grupoSuperset))
        ? destino
        : item.grupoSuperset,
  }))
  return normalizarGrupos(copia)
}

/** Tira o item do grupo; se ele estava no meio, o grupo se divide em dois. */
export function separarDoGrupo(itens: ItemGrupo[], indice: number): (string | null)[] {
  return normalizarGrupos(
    itens.map((item, k) => ({ grupoSuperset: k === indice ? null : item.grupoSuperset })),
  )
}
