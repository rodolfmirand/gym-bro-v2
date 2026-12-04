import { describe, expect, it } from 'vitest'
import { baseRecorde, cargaDoMovimento, tonelagem, tonelagemSerie } from './carga'

describe('carga do movimento (ADR-0024)', () => {
  it('total é a carga; por lado, os dois lados; unilateral, o lado que trabalha', () => {
    expect(cargaDoMovimento({ cargaKg: 100, modoCarga: 'total' })).toBe(100)
    expect(cargaDoMovimento({ cargaKg: 22.5, modoCarga: 'por_lado' })).toBe(45)
    expect(cargaDoMovimento({ cargaKg: 12, modoCarga: 'unilateral' })).toBe(12)
  })

  it('total e por lado são bilaterais; unilateral é à parte', () => {
    expect(baseRecorde('total')).toBe('bilateral')
    expect(baseRecorde('por_lado')).toBe('bilateral')
    expect(baseRecorde('unilateral')).toBe('unilateral')
  })
})

describe('tonelagem', () => {
  it('por série: 100 × 5 = 500; 20 por lado × 10 = 400; 12 unilateral × 10 = 240', () => {
    expect(tonelagemSerie({ cargaKg: 100, reps: 5, modoCarga: 'total' })).toBe(500)
    expect(tonelagemSerie({ cargaKg: 20, reps: 10, modoCarga: 'por_lado' })).toBe(400)
    expect(tonelagemSerie({ cargaKg: 12, reps: 10, modoCarga: 'unilateral' })).toBe(240)
  })

  it('soma as séries sem o aquecimento: 500 + 560 = 1.060', () => {
    expect(
      tonelagem([
        { tipo: 'aquecimento', cargaKg: 60, reps: 5, modoCarga: 'total' },
        { tipo: 'trabalho', cargaKg: 100, reps: 5, modoCarga: 'total' },
        { tipo: 'top_set', cargaKg: 80, reps: 7, modoCarga: 'total' },
      ]),
    ).toBe(1060)
  })
})
