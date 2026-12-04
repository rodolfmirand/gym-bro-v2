import { describe, expect, it } from 'vitest'
import { marcarRecordes, recordesDaSerie, recordesDoExercicio, type SerieRecorde } from './recordes'

let relogio = 0
/** Uma série; cada chamada é concluída depois da anterior. */
const s = (
  sessaoId: string,
  cargaKg: number,
  reps: number,
  o: Partial<SerieRecorde> = {},
): SerieRecorde => ({
  id: `s${++relogio}`,
  sessaoId,
  concluidaEm: relogio,
  tipo: 'trabalho',
  cargaKg,
  reps,
  modoCarga: 'total',
  rpe: null,
  ...o,
})
const tipos = (serie: SerieRecorde, historico: SerieRecorde[]) =>
  recordesDaSerie(serie, historico).map((r) => r.tipo)

describe('recordesDaSerie', () => {
  it('na primeira sessão com o exercício nada é recorde', () => {
    const a = s('A', 100, 5)
    const b = s('A', 110, 5)
    expect(tipos(a, [a, b])).toEqual([])
    expect(tipos(b, [a, b])).toEqual([])
  })

  it('e1RM, reps e volume: 100 × 6 depois de 100 × 5 (Epley 120 > 116,7; 600 kg > 500)', () => {
    const a = s('A', 100, 5)
    const b = s('B', 100, 6)
    const r = recordesDaSerie(b, [a, b])
    expect(r.map((x) => x.tipo)).toEqual(['e1rm', 'reps', 'volume'])
    expect(r[0]!.valor).toBeCloseTo(120, 6)
    expect(r[0]!.anterior).toBeCloseTo(116.67, 2)
    expect(r[1]).toMatchObject({ valor: 6, anterior: 5, cargaKg: 100 })
  })

  it('empate não é recorde', () => {
    const a = s('A', 100, 5)
    const b = s('B', 100, 5)
    expect(tipos(b, [a, b])).toEqual([])
  })

  it('reps só contra séries com carga igual ou maior: 102,5 × 3 depois de 105 × 3 não é recorde', () => {
    const a = s('A', 105, 3)
    const b = s('B', 102.5, 3)
    expect(tipos(b, [a, b])).toEqual([])
    // 102,5 × 4 passa os 3 reps feitos com 105.
    const c = s('C', 102.5, 4)
    expect(recordesDaSerie(c, [a, b, c]).find((r) => r.tipo === 'reps')).toMatchObject({
      valor: 4,
      anterior: 3,
    })
  })

  it('1RM real: single acima do melhor single', () => {
    const a = s('A', 140, 1)
    const b = s('B', 145, 1)
    const r = recordesDaSerie(b, [a, b])
    expect(r.find((x) => x.tipo === 'um_rm')).toMatchObject({ valor: 145, anterior: 140 })
  })

  it('e1RM com RPE pela tabela: 130 × 5 @ 8 = 130 ÷ 0,811 = 160,3', () => {
    const a = s('A', 120, 5, { rpe: 8 })
    const b = s('B', 130, 5, { rpe: 8 })
    const e = recordesDaSerie(b, [a, b]).find((r) => r.tipo === 'e1rm')
    expect(e?.valor).toBeCloseTo(160.3, 1)
    expect(e?.anterior).toBeCloseTo(147.97, 2)
  })

  it('volume: avisa na série que passa a maior sessão anterior, uma vez', () => {
    const anteriores = [s('A', 100, 10), s('A', 100, 10)] // 2.000 kg
    const b1 = s('B', 100, 10) // 1.000
    const b2 = s('B', 100, 10) // 2.000: empata, não passa
    const b3 = s('B', 50, 2) // 2.100: passa
    const b4 = s('B', 50, 2) // 2.200: já tinha passado
    const todas = [...anteriores, b1, b2, b3, b4]
    expect(tipos(b2, todas)).not.toContain('volume')
    expect(recordesDaSerie(b3, todas).find((r) => r.tipo === 'volume')).toMatchObject({
      valor: 2100,
      anterior: 2000,
    })
    expect(tipos(b4, todas)).not.toContain('volume')
  })

  it('por lado compara pelo total; unilateral é outra base', () => {
    const a = s('A', 40, 8) // total 40
    const b = s('B', 22.5, 8, { modoCarga: 'por_lado' }) // total 45
    expect(tipos(b, [a, b])).toContain('e1rm')
    // Primeira série unilateral depois de séries bilaterais: primeira vez da base, sem aviso.
    const c = s('C', 30, 8, { modoCarga: 'unilateral' })
    expect(tipos(c, [a, b, c])).toEqual([])
  })

  it('aquecimento e séries em blocos não batem 1RM, e1RM nem reps', () => {
    const a = s('A', 100, 5)
    const aq = s('B', 120, 5, { tipo: 'aquecimento' })
    const drop = s('B', 120, 8, { tipo: 'drop_set' })
    expect(tipos(aq, [a, aq])).toEqual([])
    expect(tipos(drop, [a, drop])).toEqual(['volume'])
  })

  it('peso do corpo: só recorde de reps', () => {
    const a = s('A', 0, 8)
    const b = s('B', 0, 10)
    expect(tipos(b, [a, b])).toEqual(['reps'])
  })
})

describe('marcarRecordes', () => {
  it('marca cada série no momento em que foi feita', () => {
    const a = s('A', 100, 5)
    const b = s('B', 105, 5)
    const c = s('C', 110, 5)
    const m = marcarRecordes([a, b, c])
    expect(m.has(a.id)).toBe(false)
    expect(m.get(b.id)?.map((r) => r.tipo)).toContain('e1rm')
    // B continua recorde do dia dela, mesmo superado por C.
    expect(m.get(c.id)?.map((r) => r.tipo)).toContain('e1rm')
  })
})

describe('recordesDoExercicio', () => {
  it('1RM, e1RM, maior carga por reps e volume', () => {
    const h = [
      s('A', 100, 5), // e1RM 116,7
      s('A', 120, 1),
      s('B', 100, 3),
      s('B', 90, 8), // e1RM 114
      s('B', 60, 5, { tipo: 'aquecimento' }),
    ]
    const [bilateral] = recordesDoExercicio(h)
    expect(bilateral?.umRm?.valor).toBe(120)
    expect(bilateral?.e1rm?.valor).toBeCloseTo(120, 6) // 120 × 1 = 120 > 116,7
    // Reps feitas: 1, 3, 5, 8. A linha de 3 (100) é coberta pela de 5 (100).
    expect(bilateral?.porReps.map((l) => [l.reps, l.valor])).toEqual([
      [1, 120],
      [5, 100],
      [8, 90],
    ])
    // Sessão A: 500 + 120 = 620; B: 300 + 720 = 1.020 (sem o aquecimento).
    expect(bilateral?.volume?.valor).toBe(1020)
  })

  it('uma seção por base', () => {
    const h = [s('A', 100, 5), s('A', 20, 10, { modoCarga: 'unilateral' })]
    expect(recordesDoExercicio(h).map((r) => r.base)).toEqual(['bilateral', 'unilateral'])
  })
})
