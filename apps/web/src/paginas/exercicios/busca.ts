// Busca e filtros da biblioteca de exercícios (S1.4, ADR-0025).
import type { Equipamento, Exercicio, GrupoMuscular } from '@gymbro/shared'

/** Minúsculas e sem acentos, para "agachamento bulgaro" achar "Agachamento búlgaro". */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

export type Filtros = {
  texto: string
  grupo: GrupoMuscular | null
  equipamento: Equipamento | null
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
