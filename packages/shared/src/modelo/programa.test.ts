import { describe, expect, it } from 'vitest'
import { programaAtivoVencedor, SeriePrescrita } from './programa'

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
