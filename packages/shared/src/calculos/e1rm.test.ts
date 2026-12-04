import { describe, expect, it } from 'vitest'
import type { SerieCalculo } from './carga'
import { e1rmSerie, entraNoE1rm, percentualRts } from './e1rm'

const serie = (o: Partial<SerieCalculo>): SerieCalculo => ({
  tipo: 'trabalho',
  cargaKg: 100,
  reps: 5,
  modoCarga: 'total',
  rpe: null,
  ...o,
})

describe('percentualRts', () => {
  it('reproduz a tabela RTS publicada', () => {
    expect(percentualRts(1, 10)).toBe(100)
    expect(percentualRts(1, 9)).toBe(95.5)
    expect(percentualRts(5, 8)).toBe(81.1)
    expect(percentualRts(3, 7)).toBe(83.7)
    expect(percentualRts(10, 9.5)).toBe(72.3)
    expect(percentualRts(12, 10)).toBe(68.0)
    expect(percentualRts(8, 6.5)).toBe(69.4)
  })

  it('estende a mesma regra ao RPE 6 (fora da tabela publicada)', () => {
    // 1 @ 6 = 5 reps efetivas; 10 @ 6 = 14.
    expect(percentualRts(1, 6)).toBe(86.3)
    expect(percentualRts(10, 6)).toBe(62.6)
  })

  it('devolve null além de 14 reps efetivas', () => {
    expect(percentualRts(12, 6.5)).toBeNull()
  })
})

describe('e1rmSerie', () => {
  it('com RPE usa a tabela: 100 × 5 @ 8 = 100 ÷ 0,811', () => {
    expect(e1rmSerie(serie({ rpe: 8 }))).toBeCloseTo(123.3, 1)
  })

  it('com RPE: 140 × 1 @ 10 = 140; 100 × 3 @ 9,5 = 100 ÷ 0,907; 60 × 10 @ 6 = 60 ÷ 0,626', () => {
    expect(e1rmSerie(serie({ cargaKg: 140, reps: 1, rpe: 10 }))).toBe(140)
    expect(e1rmSerie(serie({ reps: 3, rpe: 9.5 }))).toBeCloseTo(110.25, 2)
    expect(e1rmSerie(serie({ cargaKg: 60, reps: 10, rpe: 6 }))).toBeCloseTo(95.85, 2)
  })

  it('sem RPE usa Epley: 100 × 5 = 100 × (1 + 5/30)', () => {
    expect(e1rmSerie(serie({}))).toBeCloseTo(116.67, 2)
  })

  it('single sem RPE vale a própria carga', () => {
    expect(e1rmSerie(serie({ cargaKg: 180, reps: 1 }))).toBe(180)
  })

  it('por lado entra pelo total: 30 kg por lado × 8 = 60 × (1 + 8/30) = 76', () => {
    expect(e1rmSerie(serie({ cargaKg: 30, reps: 8, modoCarga: 'por_lado' }))).toBeCloseTo(76, 6)
  })

  it('unilateral usa a carga do lado que trabalha: 20 × 10 = 26,67', () => {
    expect(e1rmSerie(serie({ cargaKg: 20, reps: 10, modoCarga: 'unilateral' }))).toBeCloseTo(
      26.67,
      2,
    )
  })

  it('deixa de fora aquecimento, séries em blocos, mais de 10 reps e carga zero', () => {
    for (const tipo of ['aquecimento', 'drop_set', 'rest_pause', 'myo_reps', 'cluster'] as const)
      expect(e1rmSerie(serie({ tipo }))).toBeNull()
    expect(e1rmSerie(serie({ reps: 11 }))).toBeNull()
    expect(e1rmSerie(serie({ reps: 0 }))).toBeNull()
    expect(e1rmSerie(serie({ cargaKg: 0 }))).toBeNull()
  })

  it('aceita trabalho, top set, back-off e AMRAP', () => {
    for (const tipo of ['trabalho', 'top_set', 'back_off', 'amrap'] as const)
      expect(entraNoE1rm(serie({ tipo }))).toBe(true)
  })
})
