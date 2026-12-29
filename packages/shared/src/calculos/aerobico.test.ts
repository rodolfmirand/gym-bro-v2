import { describe, expect, it } from 'vitest'
import { ExercicioPrescrito } from '../modelo/programa'
import { META_INICIAL, AerobicoExecutado } from '../modelo/aerobico'
import { Exercicio } from '../modelo/exercicio'
import { calcularRitmo, totaisAerobicos } from './aerobico'

const controle = { id: 'a', createdAt: 1, updatedAt: 1, deletedAt: null, deviceId: 'x' }

describe('calcularRitmo', () => {
  const corrida = { duracaoSegundos: 1800, distanciaMetros: 5000 }

  it('dá o tempo por trecho ou a velocidade', () => {
    expect(calcularRitmo(corrida, 'min_km')).toBe(360)
    expect(calcularRitmo(corrida, 'km_h')).toBe(10)
    expect(calcularRitmo({ duracaoSegundos: 480, distanciaMetros: 2000 }, 'min_500m')).toBe(120)
    expect(calcularRitmo({ duracaoSegundos: 1200, distanciaMetros: 1000 }, 'min_100m')).toBe(120)
  })

  it('sem distância ou sem tempo, não há ritmo', () => {
    expect(calcularRitmo({ duracaoSegundos: 1800, distanciaMetros: null }, 'min_km')).toBeNull()
    expect(calcularRitmo({ duracaoSegundos: 0, distanciaMetros: 5000 }, 'km_h')).toBeNull()
  })
})

describe('totaisAerobicos', () => {
  it('soma o tempo de todos e só as distâncias informadas', () => {
    expect(
      totaisAerobicos([
        { duracaoSegundos: 600, distanciaMetros: 2000 },
        { duracaoSegundos: 300, distanciaMetros: null },
      ]),
    ).toEqual({ duracaoSegundos: 900, distanciaMetros: 2000 })
    expect(totaisAerobicos([])).toEqual({ duracaoSegundos: 0, distanciaMetros: 0 })
  })
})

describe('AerobicoExecutado', () => {
  const minimo = {
    ...controle,
    sessaoId: 's',
    exercicioSessaoId: 'e',
    exercicioId: 'x',
    duracaoSegundos: 1200,
    distanciaMetros: null,
    esforco: null,
    inclinacaoPercentual: null,
    nivel: null,
    andares: null,
    fcMedia: null,
    fcMaxima: null,
    calorias: null,
    intervalos: null,
    notas: '',
    concluidaEm: 1,
  }
  const valido = (m: object) => AerobicoExecutado.safeParse({ ...minimo, ...m }).success

  it('só a duração é obrigatória', () => {
    expect(valido({})).toBe(true)
    expect(valido({ duracaoSegundos: 0 })).toBe(false)
  })

  it('recusa FC média acima da máxima e esforço fora de 1 a 10', () => {
    expect(valido({ fcMedia: 150, fcMaxima: 170 })).toBe(true)
    expect(valido({ fcMedia: 180, fcMaxima: 170 })).toBe(false)
    expect(valido({ esforco: 11 })).toBe(false)
  })
})

describe('Exercicio com modalidade', () => {
  const base = {
    ...controle,
    nome: 'Teste',
    variacaoDeId: null,
    musculosSecundarios: [],
    equipamento: 'outro',
    modoCargaPadrao: 'total',
    origem: 'usuario',
    arquivado: false,
    notas: '',
  }
  const valido = (m: object) => Exercicio.safeParse({ ...base, ...m }).success

  it('musculação precisa de músculo; aeróbico, não', () => {
    expect(valido({ aerobico: null, musculosPrimarios: ['peito'] })).toBe(true)
    expect(valido({ aerobico: null, musculosPrimarios: [] })).toBe(false)
    expect(valido({ aerobico: 'esteira', musculosPrimarios: [] })).toBe(true)
    expect(valido({ aerobico: 'esteira', musculosPrimarios: ['peito'] })).toBe(false)
  })
})

describe('ExercicioPrescrito com meta (ADR-0070)', () => {
  const serie = {
    tipo: 'trabalho',
    repsMin: 8,
    repsMax: 12,
    cargaKg: null,
    rpeAlvo: null,
    percentual1RM: null,
  }
  const semMeta = { duracaoSegundos: null, distanciaMetros: null, esforco: null, intervalos: null }
  const valido = (series: object[], metaAerobica: object | null) =>
    ExercicioPrescrito.safeParse({
      ...controle,
      diaTreinoId: 'd',
      exercicioId: 'e',
      ordem: 0,
      grupoSuperset: null,
      descansoSegundos: 0,
      modoCarga: 'total',
      regraProgressao: 'nenhuma',
      incrementoKg: null,
      series,
      metaAerobica,
      notas: '',
    }).success

  it('tem séries ou meta, nunca os dois nem nenhum', () => {
    expect(valido([serie], null)).toBe(true)
    expect(valido([], META_INICIAL)).toBe(true)
    expect(valido([], null)).toBe(false)
    expect(valido([serie], META_INICIAL)).toBe(false)
  })

  it('aceita meta vazia e recusa valor fora do limite', () => {
    expect(valido([], semMeta)).toBe(true)
    expect(valido([], { ...semMeta, esforco: 11 })).toBe(false)
  })
})
