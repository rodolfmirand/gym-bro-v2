import { describe, expect, it } from 'vitest'
import { configuracoesPadrao } from '../modelo/configuracoes'
import { cargaMontavelAbaixo, montarCarga, tabelaAnilhas } from './anilhas'

// As anilhas padrão de Ajustes: 8 × 25, 4 × 20, 15, 10, 5, 2,5 e 1,25 (quantidade total, não de pares).
const t = tabelaAnilhas(configuracoesPadrao.anilhas)

describe('montarCarga', () => {
  it('monta com o menor número de anilhas, as mais pesadas primeiro', () => {
    expect(montarCarga(100, 20, t)).toMatchObject({ exata: true, porLado: [25, 15] })
    expect(montarCarga(62.5, 20, t)).toMatchObject({ exata: true, porLado: [20, 1.25] })
  })

  it('só a barra', () => {
    expect(montarCarga(20, 20, t)).toMatchObject({ exata: true, porLado: [] })
  })

  it('abaixo da barra: a de cima é a barra', () => {
    expect(montarCarga(15, 20, t)).toMatchObject({ exata: false, acima: 20 })
  })

  it('carga que não fecha: a de baixo e a de cima', () => {
    expect(montarCarga(101, 20, t)).toMatchObject({ exata: false, abaixo: 100, acima: 102.5 })
  })

  it('acima do que as anilhas montam: o máximo (4 × 25 + 2 × 20 + … = 207,5 por lado)', () => {
    expect(montarCarga(500, 20, t)).toMatchObject({ exata: false, abaixo: 435, acima: null })
  })

  it('respeita a quantidade de cada anilha', () => {
    const t2 = tabelaAnilhas([
      { pesoKg: 15, quantidade: 2 },
      { pesoKg: 10, quantidade: 4 },
      { pesoKg: 5, quantidade: 2 },
    ])
    expect(montarCarga(80, 20, t2)).toMatchObject({ exata: true, porLado: [15, 10, 5] })
    expect(montarCarga(120, 20, t2)).toMatchObject({ exata: false, abaixo: 100, acima: null })
  })
})

describe('cargaMontavelAbaixo', () => {
  it('arredonda para baixo, no mínimo a barra', () => {
    expect(cargaMontavelAbaixo(41, 20, t)).toBe(40)
    expect(cargaMontavelAbaixo(10, 20, t)).toBe(20)
  })
})
