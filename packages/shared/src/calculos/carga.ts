// Carga do movimento e tonelagem conforme o modo de carga (ADR-0024, ADR-0044). Funções puras.
import type { ModoCarga, TipoSerie } from '../modelo/catalogos'

/** O mínimo de uma série para os cálculos. */
export type SerieCalculo = {
  tipo: TipoSerie
  cargaKg: number
  reps: number
  modoCarga: ModoCarga
  rpe: number | null
}

/** Base de comparação dos recordes: `total` e `por_lado` juntos; `unilateral` à parte (ADR-0024). */
export type BaseRecorde = 'bilateral' | 'unilateral'

export function baseRecorde(modo: ModoCarga): BaseRecorde {
  return modo === 'unilateral' ? 'unilateral' : 'bilateral'
}

/** Carga do movimento: o total em `total`; os dois lados em `por_lado`; o lado que trabalha em `unilateral`. */
export function cargaDoMovimento(s: Pick<SerieCalculo, 'cargaKg' | 'modoCarga'>): number {
  return s.modoCarga === 'por_lado' ? s.cargaKg * 2 : s.cargaKg
}

/** Tonelagem de uma série: carga do movimento × reps, e × 2 no unilateral (os dois lados foram feitos). */
export function tonelagemSerie(s: Pick<SerieCalculo, 'cargaKg' | 'reps' | 'modoCarga'>): number {
  return cargaDoMovimento(s) * s.reps * (s.modoCarga === 'unilateral' ? 2 : 1)
}

/** Tonelagem de várias séries (de um exercício, uma sessão, uma semana), sem o aquecimento (ADR-0007). */
export function tonelagem(
  series: Pick<SerieCalculo, 'tipo' | 'cargaKg' | 'reps' | 'modoCarga'>[],
): number {
  return series.reduce((soma, s) => (s.tipo === 'aquecimento' ? soma : soma + tonelagemSerie(s)), 0)
}
