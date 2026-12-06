import { describe, expect, it } from 'vitest'
import { MetaSeries } from '../modelo/configuracoes'
import { e1rmPorSessao, tonelagemPorSemana } from './progresso'
import type { SerieHistorico } from './progressao'
import { situacaoMeta } from './volume'

const h = (
  sessaoId: string,
  concluidaEm: number,
  cargaKg: number,
  reps: number,
  o: Partial<SerieHistorico> = {},
): SerieHistorico => ({
  sessaoId,
  concluidaEm,
  tipo: 'trabalho',
  cargaKg,
  reps,
  modoCarga: 'total',
  rpe: null,
  ...o,
})

describe('e1rmPorSessao', () => {
  const historico = [
    h('a', 1, 60, 10, { tipo: 'aquecimento' }), // aquecimento: fora, mas marca o início da sessão
    h('a', 2, 100, 5), // Epley 116,7
    h('a', 3, 100, 3, { rpe: 8 }), // 100 / 0,863 = 115,9
    h('b', 10, 105, 5, { rpe: 8 }), // 105 / 0,811 = 129,5
    h('c', 20, 50, 5, { modoCarga: 'unilateral' }),
    h('d', 30, 60, 12), // mais de 10 reps: sem e1RM
  ]

  it('o maior e1RM de cada sessão, na base pedida, da mais antiga para a mais recente', () => {
    const pontos = e1rmPorSessao(historico, 'bilateral')
    expect(pontos.map((p) => [p.sessaoId, p.data])).toEqual([
      ['a', 1],
      ['b', 10],
    ])
    expect(pontos[0]!.e1rmKg).toBeCloseTo(116.67, 2)
    expect(pontos[0]!.serie.reps).toBe(5)
    expect(pontos[1]!.e1rmKg).toBeCloseTo(129.47, 2)
  })

  it('unilateral é outra base; desde corta as sessões antigas', () => {
    expect(e1rmPorSessao(historico, 'unilateral').map((p) => p.sessaoId)).toEqual(['c'])
    expect(e1rmPorSessao(historico, 'bilateral', 5).map((p) => p.sessaoId)).toEqual(['b'])
  })
})

describe('tonelagemPorSemana', () => {
  // 2026-11-23 é segunda-feira.
  const dia = (d: number, h = 12) => new Date(2026, 10, d, h).getTime()

  it('soma por semana de segunda a domingo e põe zero nas semanas sem treino', () => {
    const semanas = tonelagemPorSemana(
      [
        { iniciadaEm: dia(23), tonelagemKg: 1000 },
        { iniciadaEm: dia(29, 23), tonelagemKg: 500 }, // domingo à noite: mesma semana
        { iniciadaEm: dia(30 + 7), tonelagemKg: 800 }, // 7/12, segunda da 3ª semana
      ],
      dia(24),
      dia(30 + 8),
    )
    expect(semanas.map((s) => [new Date(s.inicio).getDate(), s.tonelagemKg, s.treinos])).toEqual([
      [23, 1500, 2],
      [30, 0, 0],
      [7, 800, 1],
    ])
  })
})

describe('situacaoMeta e MetaSeries', () => {
  const meta = { min: 10, max: 20 }

  it('abaixo, dentro (inclusive nas pontas) e acima, com meia série', () => {
    expect(situacaoMeta(9.5, meta)).toBe('abaixo')
    expect(situacaoMeta(10, meta)).toBe('dentro')
    expect(situacaoMeta(20, meta)).toBe('dentro')
    expect(situacaoMeta(20.5, meta)).toBe('acima')
  })

  it('o mínimo não pode passar do máximo', () => {
    expect(MetaSeries.safeParse({ min: 10, max: 20 }).success).toBe(true)
    expect(MetaSeries.safeParse({ min: 12, max: 12 }).success).toBe(true)
    expect(MetaSeries.safeParse({ min: 21, max: 20 }).success).toBe(false)
  })
})
