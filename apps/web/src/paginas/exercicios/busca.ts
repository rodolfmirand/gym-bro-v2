// Busca e filtros da biblioteca de exercícios (S1.4, ADR-0025).
import type { Equipamento, Exercicio, GrupoMuscular } from '@gymbro/shared'
import { normalizar } from '../../dados/texto'

export { normalizar }

/** As duas abas da biblioteca (ADR-0068). */
export type TipoExercicio = 'musculacao' | 'aerobico'

export type Filtros = {
  texto: string
  grupo: GrupoMuscular | null
  equipamento: Equipamento | null
}

/** Separa os exercícios pelas abas, mantendo a ordem. */
export function separarPorTipo(exercicios: Exercicio[]): Record<TipoExercicio, Exercicio[]> {
  return {
    musculacao: exercicios.filter((e) => !e.aerobico),
    aerobico: exercicios.filter((e) => e.aerobico),
  }
}

/** Aba mostrada numa busca: a escolhida ou, se ela não tem resultado e a outra tem, a outra. */
export function abaComResultado(
  escolhida: TipoExercicio,
  resultado: Record<TipoExercicio, Exercicio[]>,
): TipoExercicio {
  const outra = escolhida === 'musculacao' ? 'aerobico' : 'musculacao'
  return resultado[escolhida].length === 0 && resultado[outra].length > 0 ? outra : escolhida
}

/** Exercícios visíveis (não excluídos nem arquivados) que batem com os filtros, em ordem alfabética. */
export function filtrarExercicios(exercicios: Exercicio[], filtros: Filtros): Exercicio[] {
  // Cada palavra digitada precisa aparecer no nome, em qualquer ordem ("supino halt" acha o com halteres).
  const palavras = normalizar(filtros.texto).split(/\s+/).filter(Boolean)
  return exercicios
    .filter(
      (e) =>
        e.deletedAt === null &&
        !e.arquivado &&
        (!filtros.grupo || e.musculosPrimarios.includes(filtros.grupo)) &&
        (!filtros.equipamento || e.equipamento === filtros.equipamento) &&
        palavras.every((p) => normalizar(e.nome).includes(p)),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}
