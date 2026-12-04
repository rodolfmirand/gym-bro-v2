import { describe, expect, it } from 'vitest'
import type { GrupoMuscular } from '../modelo/catalogos'
import { seriesPorGrupo, type MusculosExercicio } from './volume'

const exercicios = new Map<string, MusculosExercicio>([
  [
    'supino',
    { musculosPrimarios: ['peito'], musculosSecundarios: ['triceps', 'deltoide_anterior'] },
  ],
  [
    'remada',
    { musculosPrimarios: ['costas'], musculosSecundarios: ['biceps', 'deltoide_posterior'] },
  ],
  // Músculo repetido nas duas listas: conta só como primário.
  ['mergulho', { musculosPrimarios: ['peito', 'triceps'], musculosSecundarios: ['triceps'] }],
])

const objeto = (m: Map<GrupoMuscular, number>) => Object.fromEntries(m)

describe('seriesPorGrupo', () => {
  it('primário conta 1 e secundário 0,5, sem o aquecimento', () => {
    const v = seriesPorGrupo(
      [
        { exercicioId: 'supino', tipo: 'aquecimento' },
        { exercicioId: 'supino', tipo: 'trabalho' },
        { exercicioId: 'supino', tipo: 'trabalho' },
        { exercicioId: 'supino', tipo: 'drop_set' },
        { exercicioId: 'remada', tipo: 'trabalho' },
      ],
      exercicios,
    )
    // Supino: 3 séries → peito 3, tríceps 1,5, deltoide anterior 1,5. Remada: 1 → costas 1, bíceps e posterior 0,5.
    expect(objeto(v)).toEqual({
      peito: 3,
      triceps: 1.5,
      deltoide_anterior: 1.5,
      costas: 1,
      biceps: 0.5,
      deltoide_posterior: 0.5,
    })
  })

  it('músculo nas duas listas conta só como primário', () => {
    const v = seriesPorGrupo([{ exercicioId: 'mergulho', tipo: 'trabalho' }], exercicios)
    expect(objeto(v)).toEqual({ peito: 1, triceps: 1 })
  })

  it('ignora exercício desconhecido', () => {
    expect(seriesPorGrupo([{ exercicioId: 'sumiu', tipo: 'trabalho' }], exercicios).size).toBe(0)
  })
})
