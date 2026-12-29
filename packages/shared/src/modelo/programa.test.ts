import { describe, expect, it } from 'vitest'
import {
  indiceSemanaAtual,
  indiceSemanaSeguinte,
  inicioParaSemana,
  programaAtivoVencedor,
  SeriePrescrita,
} from './programa'

const programa = (
  id: string,
  ativo: boolean,
  ativadoEm: number | null,
  updatedAt = 1,
): { id: string; ativo: boolean; ativadoEm: number | null; updatedAt: number } => ({
  id,
  ativo,
  ativadoEm,
  updatedAt,
})

describe('programaAtivoVencedor', () => {
  it('sem programa ativo, não há vencedor', () => {
    expect(programaAtivoVencedor([])).toBeUndefined()
    expect(programaAtivoVencedor([programa('a', false, 5)])).toBeUndefined()
  })

  it('com um só ativo, é ele', () => {
    expect(programaAtivoVencedor([programa('a', false, 9), programa('b', true, 1)])?.id).toBe('b')
  })

  it('vence a ativação mais recente', () => {
    const lista = [programa('a', true, 10, 50), programa('b', true, 20, 30)]
    expect(programaAtivoVencedor(lista)?.id).toBe('b')
    expect(programaAtivoVencedor([...lista].reverse())?.id).toBe('b')
  })

  it('no empate de ativação, vence a escrita mais recente e depois o maior id', () => {
    expect(
      programaAtivoVencedor([programa('a', true, 10, 40), programa('b', true, 10, 30)])?.id,
    ).toBe('a')
    expect(
      programaAtivoVencedor([programa('b', true, 10, 30), programa('a', true, 10, 30)])?.id,
    ).toBe('b')
  })

  it('ativação vazia conta como a mais antiga', () => {
    expect(programaAtivoVencedor([programa('a', true, null, 99), programa('b', true, 1)])?.id).toBe(
      'b',
    )
  })
})

describe('semana atual e repetição (ADR-0069)', () => {
  // Quarta-feira, 7 de janeiro de 2026.
  const inicio = new Date(2026, 0, 7, 12).getTime()
  const depois = (semanas: number) => new Date(2026, 0, 7 + semanas * 7, 12).getTime()
  const sequencia = (repetirDesde: number, total: number, quantas: number) =>
    Array.from(
      { length: quantas },
      (_, i) => indiceSemanaAtual({ inicioEm: inicio, repetirDesde }, total, depois(i)) + 1,
    )

  it('repete todas as semanas, só as finais ou só a última', () => {
    expect(sequencia(0, 4, 9)).toEqual([1, 2, 3, 4, 1, 2, 3, 4, 1])
    expect(sequencia(2, 4, 9)).toEqual([1, 2, 3, 4, 3, 4, 3, 4, 3])
    expect(sequencia(3, 4, 7)).toEqual([1, 2, 3, 4, 4, 4, 4])
    expect(sequencia(0, 1, 3)).toEqual([1, 1, 1])
  })

  it('repetição além das semanas que existem vale como a última', () => {
    expect(sequencia(9, 2, 4)).toEqual([1, 2, 2, 2])
  })

  it('a semana seguinte é sempre a que o calendário mostra depois', () => {
    for (const desde of [0, 1, 2, 3]) {
      const s = sequencia(desde, 4, 12)
      for (let i = 1; i < s.length; i++)
        expect(indiceSemanaSeguinte(s[i - 1]! - 1, desde, 4)).toBe(s[i]! - 1)
    }
  })

  it('escolher a semana atual vale com qualquer repetição', () => {
    for (const desde of [0, 2, 3])
      for (const indice of [0, 1, 2, 3])
        expect(
          indiceSemanaAtual(
            { inicioEm: inicioParaSemana(indice, inicio), repetirDesde: desde },
            4,
            inicio,
          ),
        ).toBe(indice)
  })
})

describe('SeriePrescrita', () => {
  const serie = {
    tipo: 'trabalho',
    repsMin: 8,
    repsMax: 12,
    cargaKg: null,
    rpeAlvo: null,
    percentual1RM: null,
  }
  const valida = (mudancas: object) => SeriePrescrita.safeParse({ ...serie, ...mudancas }).success

  it('aceita reps fixas ou faixa, e recusa a faixa invertida', () => {
    expect(valida({})).toBe(true)
    expect(valida({ repsMin: 5, repsMax: 5 })).toBe(true)
    expect(valida({ repsMin: 12, repsMax: 8 })).toBe(false)
  })

  it('aceita um alvo de carga por vez, com ou sem RPE', () => {
    expect(valida({ cargaKg: 100, rpeAlvo: 8 })).toBe(true)
    expect(valida({ percentual1RM: 80, rpeAlvo: 8 })).toBe(true)
    expect(valida({ cargaKg: 100, percentual1RM: 80 })).toBe(false)
    expect(valida({ cargaKg: 0, percentual1RM: 80 })).toBe(false)
  })
})
