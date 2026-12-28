import {
  rotuloEquipamento,
  rotuloGrupoMuscular,
  rotuloModalidade,
  type Exercicio,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from '../../dados/banco'

/** Todos os exercícios do banco local, atualizados ao vivo; `undefined` enquanto carrega. */
export function useExercicios(): Exercicio[] | undefined {
  return useLiveQuery(() => banco.exercicios.toArray())
}

/** "Peito, Tríceps · Barra" ou, no aeróbico, "Aeróbico · Esteira" (ADR-0068). */
export function descricaoExercicio(e: Exercicio): string {
  if (e.aerobico) return `Aeróbico · ${rotuloModalidade[e.aerobico]}`
  const musculos = e.musculosPrimarios.map((m) => rotuloGrupoMuscular[m]).join(', ')
  return `${musculos} · ${rotuloEquipamento[e.equipamento]}`
}

/** Endereço da tela de detalhe (o id da biblioteca tem `:`, então vai codificado). */
export function caminhoExercicio(id: string): string {
  return `/exercicios/${encodeURIComponent(id)}`
}

/** Endereço da lista de um grupo muscular. */
export function caminhoGrupo(grupo: string): string {
  return `/exercicios/grupo/${grupo}`
}

/** Como o peso é anotado em cada modo de carga (ADR-0024). */
export const explicacaoModo = {
  total: 'O peso anotado é o total do movimento.',
  por_lado: 'O peso anotado é o de cada lado (ex.: cada halter).',
  unilateral: 'Um lado por vez: peso e reps de um lado.',
} as const
