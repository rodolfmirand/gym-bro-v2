import { describe, expect, it } from 'vitest'
import { PedidoPush, validarRegistroSync, vence } from './sync'

describe('vence', () => {
  it('a escrita mais nova vence', () => {
    expect(vence({ updatedAt: 2, deviceId: 'a' }, { updatedAt: 1, deviceId: 'z' })).toBe(true)
    expect(vence({ updatedAt: 1, deviceId: 'z' }, { updatedAt: 2, deviceId: 'a' })).toBe(false)
  })

  it('no empate de instante, vence o aparelho maior', () => {
    expect(vence({ updatedAt: 5, deviceId: 'b' }, { updatedAt: 5, deviceId: 'a' })).toBe(true)
    expect(vence({ updatedAt: 5, deviceId: 'a' }, { updatedAt: 5, deviceId: 'b' })).toBe(false)
  })

  it('compara o aparelho por unidade de código, como a collation C', () => {
    // Maiúscula vem antes de minúscula em C; numa collation de idioma seria o contrário.
    expect(vence({ updatedAt: 5, deviceId: 'a' }, { updatedAt: 5, deviceId: 'B' })).toBe(true)
  })

  it('versões iguais não vencem', () => {
    expect(vence({ updatedAt: 5, deviceId: 'a' }, { updatedAt: 5, deviceId: 'a' })).toBe(false)
  })
})

const configuracoes = {
  id: 'configuracoes',
  createdAt: 1,
  updatedAt: 2,
  deletedAt: null,
  deviceId: 'aparelho',
  pesoBarraKg: 20,
  anilhas: [{ pesoKg: 20, quantidade: 2 }],
  descansoPadraoSegundos: 120,
  metasSeriesSemanais: {},
}

describe('validarRegistroSync', () => {
  it('aceita um registro válido da tabela', () => {
    const r = validarRegistroSync('configuracoes', configuracoes)
    expect(r.ok).toBe(true)
  })

  it('recusa com o caminho do campo inválido', () => {
    const r = validarRegistroSync('configuracoes', { ...configuracoes, pesoBarraKg: -1 })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.erro).toContain('pesoBarraKg')
  })

  it('recusa um registro de outra tabela', () => {
    expect(validarRegistroSync('sessoes', configuracoes).ok).toBe(false)
  })
})

describe('PedidoPush', () => {
  it('recusa tabela desconhecida', () => {
    const r = PedidoPush.safeParse({ registros: [{ tabela: 'usuarios', registro: {} }] })
    expect(r.success).toBe(false)
  })
})
