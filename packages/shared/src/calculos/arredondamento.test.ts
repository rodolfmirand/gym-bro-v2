import { describe, expect, it } from 'vitest'
import { configuracoesPadrao } from '../modelo/configuracoes'
import { tabelaAnilhas } from './anilhas'
import { arredondarCarga } from './arredondamento'

const ANILHAS_PADRAO = configuracoesPadrao.anilhas

const barra = { pesoKg: 20, tabela: tabelaAnilhas(ANILHAS_PADRAO) }
const naBarra = (kg: number) => arredondarCarga(kg, { barra, incrementoKg: 2.5 })
const comIncremento = (kg: number, incrementoKg: number) =>
  arredondarCarga(kg, { barra: null, incrementoKg })

describe('arredondarCarga na barra', () => {
  it('carga exata não muda', () => {
    expect(naBarra(62.5)).toBe(62.5)
  })

  it('vai para a montável mais próxima: 101 → 100; 101,5 → 102,5', () => {
    expect(naBarra(101)).toBe(100)
    expect(naBarra(101.5)).toBe(102.5)
  })

  it('empate fica com a de baixo: 101,25 → 100', () => {
    expect(naBarra(101.25)).toBe(100)
  })

  it('nunca abaixo da barra, nem acima do que as anilhas montam', () => {
    expect(naBarra(15)).toBe(20)
    expect(naBarra(500)).toBe(435)
  })

  it('sem anilhas de 1,25: 101,25 → 100 (102,5 não monta)', () => {
    const semMicro = tabelaAnilhas(ANILHAS_PADRAO.filter((a) => a.pesoKg !== 1.25))
    expect(
      arredondarCarga(101.25, { barra: { pesoKg: 20, tabela: semMicro }, incrementoKg: 2.5 }),
    ).toBe(100)
    expect(
      arredondarCarga(103, { barra: { pesoKg: 20, tabela: semMicro }, incrementoKg: 2.5 }),
    ).toBe(105)
  })
})

describe('arredondarCarga pelo incremento', () => {
  it('múltiplo mais próximo: 101,2 → 100; 101,3 → 102,5', () => {
    expect(comIncremento(101.2, 2.5)).toBe(100)
    expect(comIncremento(101.3, 2.5)).toBe(102.5)
  })

  it('empate fica com o de baixo: 101,25 → 100; halteres de 2 em 2: 23 → 22', () => {
    expect(comIncremento(101.25, 2.5)).toBe(100)
    expect(comIncremento(23, 2)).toBe(22)
    expect(comIncremento(23.1, 2)).toBe(24)
  })

  it('sem erro de ponto flutuante e nunca abaixo de zero', () => {
    expect(comIncremento(0.3, 0.5)).toBe(0.5)
    expect(comIncremento(7.35, 0.1)).toBe(7.3)
    expect(comIncremento(-3, 2.5)).toBe(0)
  })
})
