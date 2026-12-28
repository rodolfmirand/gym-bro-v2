// Busca e filtros da biblioteca de exercícios (S1.4, ADR-0025).
import type { Equipamento, Exercicio, GrupoMuscular } from '@gymbro/shared'
import { normalizar } from '../../dados/texto'

export { normalizar }

/** Grupo da biblioteca: um músculo ou os aeróbicos (ADR-0068). */
export type GrupoBiblioteca = GrupoMuscular | 'aerobico'

export type Filtros = {
  texto: string
  grupo: GrupoBiblioteca | null
  equipamento: Equipamento | null
}

/** Grupos em que o exercício aparece. */
export const gruposDo = (e: Exercicio): GrupoBiblioteca[] =>
  e.aerobico ? ['aerobico'] : e.musculosPrimarios

/** Exercícios visíveis (não excluídos nem arquivados) que batem com os filtros, em ordem alfabética. */
export function filtrarExercicios(exercicios: Exercicio[], filtros: Filtros): Exercicio[] {
  // Cada palavra digitada precisa aparecer no nome, em qualquer ordem ("supino halt" acha o com halteres).
  const palavras = normalizar(filtros.texto).split(/\s+/).filter(Boolean)
  return exercicios
    .filter(
      (e) =>
        e.deletedAt === null &&
        !e.arquivado &&
        (!filtros.grupo || gruposDo(e).includes(filtros.grupo)) &&
        (!filtros.equipamento || e.equipamento === filtros.equipamento) &&
        palavras.every((p) => normalizar(e.nome).includes(p)),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}
