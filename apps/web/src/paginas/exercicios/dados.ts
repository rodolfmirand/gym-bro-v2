import type { Exercicio } from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from '../../dados/banco'

/** Todos os exercícios do banco local, atualizados ao vivo; `undefined` enquanto carrega. */
export function useExercicios(): Exercicio[] | undefined {
  return useLiveQuery(() => banco.exercicios.toArray())
}

/** Endereço da tela de detalhe (o id da biblioteca tem `:`, então vai codificado). */
export function caminhoExercicio(id: string): string {
  return `/exercicios/${encodeURIComponent(id)}`
}

/** Endereço da lista de um grupo muscular. */
export function caminhoGrupo(grupo: string): string {
  return `/exercicios/grupo/${grupo}`
}
