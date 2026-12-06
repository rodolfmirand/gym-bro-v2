import { describe, expect, it } from 'vitest'
import { programaAtivoVencedor } from './programa'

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
