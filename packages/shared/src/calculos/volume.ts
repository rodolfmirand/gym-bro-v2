// Volume semanal por grupo muscular (ADR-0007, ADR-0044): séries que não são aquecimento, primário 1 e
// secundário 0,5. Funções puras; quem chama escolhe as séries (ex.: as da semana, de segunda a domingo).
import type { GrupoMuscular, TipoSerie } from '../modelo/catalogos'
import type { MetaSeries } from '../modelo/configuracoes'
import type { Exercicio } from '../modelo/exercicio'

export type MusculosExercicio = Pick<Exercicio, 'musculosPrimarios' | 'musculosSecundarios'>

/**
 * Séries por grupo muscular. Cada série que não é aquecimento conta (a unilateral, com os dois lados, conta uma).
 * Um músculo nas duas listas do exercício conta só como primário. Séries de exercício desconhecido não contam.
 */
export function seriesPorGrupo(
  series: { exercicioId: string; tipo: TipoSerie }[],
  exercicios: ReadonlyMap<string, MusculosExercicio>,
): Map<GrupoMuscular, number> {
  const volume = new Map<GrupoMuscular, number>()
  const somar = (grupo: GrupoMuscular, valor: number) =>
    volume.set(grupo, (volume.get(grupo) ?? 0) + valor)
  for (const s of series) {
    if (s.tipo === 'aquecimento') continue
    const ex = exercicios.get(s.exercicioId)
    if (!ex) continue
    const primarios = new Set(ex.musculosPrimarios)
    for (const g of primarios) somar(g, 1)
    for (const g of new Set(ex.musculosSecundarios)) if (!primarios.has(g)) somar(g, 0.5)
  }
  return volume
}

/** Onde as séries da semana ficam em relação à meta (ADR-0049). */
export type SituacaoMeta = 'abaixo' | 'dentro' | 'acima'

/** Compara as séries (com as meias do secundário, sem arredondar) com a faixa da meta. */
export function situacaoMeta(series: number, meta: MetaSeries): SituacaoMeta {
  if (series < meta.min) return 'abaixo'
  if (series > meta.max) return 'acima'
  return 'dentro'
}
