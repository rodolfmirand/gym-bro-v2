import { describe, expect, it } from 'vitest'
import { configuracoesPadrao } from '../modelo/configuracoes'
import { tabelaAnilhas } from './anilhas'
import { arredondarCarga } from './arredondamento'
import {
  cargaPorPercentual,
  cargaPorRpe,
  e1rmAtual,
  progressaoDupla,
  sessaoDeReferencia,
  type SerieHistorico,
} from './progressao'

const DIA = 24 * 60 * 60 * 1000
const barra = { pesoKg: 20, tabela: tabelaAnilhas(configuracoesPadrao.anilhas) }
const naBarra = (kg: number) => arredondarCarga(kg, { barra, incrementoKg: 2.5 })
const halteres = (kg: number) => arredondarCarga(kg, { barra: null, incrementoKg: 2 })

const h = (
  sessaoId: string,
  dia: number,
  cargaKg: number,
  reps: number,
  o: Partial<SerieHistorico> = {},
): SerieHistorico => ({
  sessaoId,
  concluidaEm: dia * DIA,
  tipo: 'trabalho',
  cargaKg,
  reps,
  modoCarga: 'total',
  rpe: null,
  ...o,
})

describe('e1rmAtual', () => {
  const atual = { sessaoId: 'hoje', inicioEm: 100 * DIA, modoCarga: 'total' as const }

  it('o maior e1RM dos últimos 28 dias, fora a sessão atual', () => {
    const historico = [
      h('a', 60, 150, 1), // fora da janela
      h('b', 80, 100, 5, { rpe: 8 }), // 100 / 0,811 = 123,3
      h('c', 90, 100, 5), // Epley 116,7
      h('hoje', 100.01, 200, 1),
    ]
    expect(e1rmAtual(historico, atual)).toBeCloseTo(100 / 0.811, 6)
  })

  it('sem série na janela, o maior da última sessão que teve um', () => {
    const historico = [h('a', 10, 150, 1), h('b', 40, 100, 5), h('b', 40, 110, 3)]
    // b: 116,7 e 121; a (mais antiga) não conta.
    expect(e1rmAtual(historico, atual)).toBeCloseTo(121, 6)
  })

  it('por lado conta pelo movimento; unilateral é outra base', () => {
    const historico = [
      h('a', 90, 30, 1, { modoCarga: 'por_lado' }),
      h('b', 95, 50, 1, { modoCarga: 'unilateral' }),
    ]
    expect(e1rmAtual(historico, atual)).toBe(60)
    expect(e1rmAtual(historico, { ...atual, modoCarga: 'unilateral' })).toBe(50)
  })

  it('sem e1RM (aquecimento, mais de 10 reps, peso do corpo): null', () => {
    const historico = [
      h('a', 90, 60, 5, { tipo: 'aquecimento' }),
      h('a', 90, 60, 12),
      h('a', 90, 0, 8),
    ]
    expect(e1rmAtual(historico, atual)).toBeNull()
  })
})

describe('sessaoDeReferencia', () => {
  it('a sessão mais recente, fora as ignoradas (atual e deload)', () => {
    const historico = [h('a', 1, 100, 5), h('d', 2, 60, 5), h('hoje', 3, 100, 5)]
    const ref = sessaoDeReferencia(historico, (id) => id === 'hoje' || id === 'd')
    expect(ref.map((s) => s.sessaoId)).toEqual(['a'])
    expect(sessaoDeReferencia(historico, () => true)).toEqual([])
  })
})

describe('cargaPorRpe e cargaPorPercentual', () => {
  it('e1RM 140, 5 reps @ 8 = 81,1% = 113,5 → 112,5 kg na barra', () => {
    expect(cargaPorRpe(140, 5, 8, 'total', naBarra)).toBe(112.5)
  })

  it('fora da tabela RTS (15 reps @ 6): null', () => {
    expect(cargaPorRpe(140, 15, 6, 'total', naBarra)).toBeNull()
  })

  it('80% de 150 = 120 kg; por lado é a metade, arredondada por lado', () => {
    expect(cargaPorPercentual(150, 80, 'total', naBarra)).toBe(120)
    // 75% de 70 = 52,5 → 26,25 por lado → 26 kg (halteres de 2 em 2).
    expect(cargaPorPercentual(70, 75, 'por_lado', halteres)).toBe(26)
  })
})

const faixa = (n: number, repsMin: number, repsMax: number) =>
  Array.from({ length: n }, () => ({ tipo: 'trabalho' as const, repsMin, repsMax }))
const ref = (cargaKg: number, ...reps: number[]) =>
  reps.map((r, ordem) => ({
    tipo: 'trabalho' as const,
    cargaKg,
    reps: r,
    modoCarga: 'total' as const,
    rpe: null,
    ordem,
  }))
const opcoes = { modoCarga: 'total' as const, incrementoKg: 2.5, arredondar: naBarra }

describe('progressaoDupla', () => {
  it('todas no topo (3 × 8–12 com 12, 12, 12): +2,5 kg e volta ao mínimo', () => {
    const p = progressaoDupla(faixa(3, 8, 12), ref(100, 12, 12, 12), opcoes)
    expect(p?.motivo).toEqual({ tipo: 'subiu', topo: 12, repsFixas: false, incrementoKg: 2.5 })
    expect([...p!.alvos.values()]).toEqual([
      { cargaKg: 102.5, reps: 8 },
      { cargaKg: 102.5, reps: 8 },
      { cargaKg: 102.5, reps: 8 },
    ])
  })

  it('faltou o topo numa série: mesma carga, +1 rep até o topo', () => {
    const p = progressaoDupla(faixa(3, 8, 12), ref(100, 12, 10, 9), opcoes)
    expect(p?.motivo).toEqual({ tipo: 'manteve', topo: 12 })
    expect([...p!.alvos.values()].map((a) => [a.cargaKg, a.reps])).toEqual([
      [100, 12],
      [100, 11],
      [100, 10],
    ])
  })

  it('reps fixas (3 × 5) viram progressão linear', () => {
    const p = progressaoDupla(faixa(3, 5, 5), ref(100, 5, 5, 5), opcoes)
    expect(p?.motivo).toMatchObject({ tipo: 'subiu', topo: 5, repsFixas: true })
    expect(p!.alvos.get(0)).toEqual({ cargaKg: 102.5, reps: 5 })
  })

  it('pareia as séries de trabalho pela ordem, ignorando o aquecimento dos dois lados', () => {
    const plano = [
      { tipo: 'aquecimento' as const, repsMin: 10, repsMax: 10 },
      { tipo: 'aquecimento' as const, repsMin: 5, repsMax: 5 },
      ...faixa(2, 8, 12),
    ]
    const p = progressaoDupla(plano, ref(100, 12, 12), opcoes)
    expect([...p!.alvos.keys()]).toEqual([2, 3])
    expect(p?.motivo.tipo).toBe('subiu')
  })

  it('série a mais no plano fica sem alvo; topos diferentes dão topo null', () => {
    const plano = [...faixa(1, 3, 5), ...faixa(2, 8, 12)]
    const p = progressaoDupla(plano, ref(100, 5, 12), opcoes)
    expect([...p!.alvos.keys()]).toEqual([0, 1])
    expect(p?.motivo).toEqual({ tipo: 'subiu', topo: null, repsFixas: false, incrementoKg: 2.5 })
  })

  it('por lado: a carga do movimento volta ao modo do exercício', () => {
    const referencia = ref(20, 12, 12).map((s) => ({ ...s, modoCarga: 'por_lado' as const }))
    const p = progressaoDupla(faixa(2, 8, 12), referencia, {
      modoCarga: 'por_lado',
      incrementoKg: 2,
      arredondar: halteres,
    })
    expect(p!.alvos.get(0)).toEqual({ cargaKg: 22, reps: 8 })
  })

  it('sem referência ou em outra base: null', () => {
    expect(progressaoDupla(faixa(3, 8, 12), [], opcoes)).toBeNull()
    const unilateral = ref(20, 12).map((s) => ({ ...s, modoCarga: 'unilateral' as const }))
    expect(progressaoDupla(faixa(1, 8, 12), unilateral, opcoes)).toBeNull()
  })
})
