// 1RM estimado (ADR-0007, ADR-0044): tabela RPE de Tuchscherer com RPE; Epley sem RPE. Funções puras.
import type { TipoSerie } from '../modelo/catalogos'
import { cargaDoMovimento, type SerieCalculo } from './carga'

/**
 * Tabela RPE de Tuchscherer (RTS) pelas reps efetivas (`reps + 10 − RPE`), de 1 a 14, de meio em meio: o % do
 * 1RM. Reproduz a tabela publicada (RPE 6,5 a 10, 1 a 12 reps) e estende a mesma regra ao RPE 6.
 */
export const PERCENTUAL_RTS: readonly number[] = [
  100, 97.8, 95.5, 93.9, 92.2, 90.7, 89.2, 87.8, 86.3, 85.0, 83.7, 82.4, 81.1, 79.9, 78.6, 77.4,
  76.2, 75.1, 73.9, 72.3, 70.7, 69.4, 68.0, 66.7, 65.3, 64.0, 62.6,
]

/** Reps máximas de uma série que entra no e1RM. */
export const REPS_MAX_E1RM = 10

/** Tipos fora do e1RM: as reps vêm em blocos ou com pausas, e o e1RM sairia inflado. */
const FORA_DO_E1RM: ReadonlySet<TipoSerie> = new Set([
  'aquecimento',
  'drop_set',
  'rest_pause',
  'myo_reps',
  'cluster',
])

/** % do 1RM para `reps` com `rpe` (ADR-0044); `null` fora da tabela. */
export function percentualRts(reps: number, rpe: number): number | null {
  const indice = Math.round((reps + 10 - rpe - 1) * 2)
  return PERCENTUAL_RTS[indice] ?? null
}

/** A série entra no e1RM? Trabalho, top set, back-off ou AMRAP, de 1 a 10 reps e com carga. */
export function entraNoE1rm(s: Pick<SerieCalculo, 'tipo' | 'cargaKg' | 'reps'>): boolean {
  return !FORA_DO_E1RM.has(s.tipo) && s.cargaKg > 0 && s.reps >= 1 && s.reps <= REPS_MAX_E1RM
}

/**
 * e1RM da série, pela carga do movimento (ADR-0024); `null` se ela não entra no cálculo. Com RPE, a tabela RTS;
 * sem RPE, Epley (`carga × (1 + reps / 30)`), e um single vale a própria carga. Sem arredondar.
 */
export function e1rmSerie(s: SerieCalculo): number | null {
  if (!entraNoE1rm(s)) return null
  const carga = cargaDoMovimento(s)
  if (s.rpe !== null) {
    const pct = percentualRts(s.reps, s.rpe)
    if (pct !== null) return carga / (pct / 100)
  }
  return s.reps === 1 ? carga : carga * (1 + s.reps / 30)
}
