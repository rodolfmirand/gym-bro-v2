import { describe, expect, it } from 'vitest'
import { mudancasDaFicha, planejarDia, type MudancaFicha } from './mudancasFicha'

const p = (
  id: string,
  exercicioId: string,
  grupoSuperset: string | null = null,
  createdAt = 0,
) => ({
  id,
  exercicioId,
  grupoSuperset,
  createdAt,
})
const e = (id: string, exercicioId: string, exercicioPrescritoId: string | null) => ({
  id,
  exercicioId,
  exercicioPrescritoId,
})
const f = (exercicioSessaoId: string, exercicioId: string) => ({ exercicioSessaoId, exercicioId })

const dia = [p('p1', 'supino'), p('p2', 'crucifixo'), p('p3', 'triceps')]
const comparar = (
  sessao: ReturnType<typeof e>[],
  feitas: ReturnType<typeof f>[],
  ficha: ReturnType<typeof p>[] = dia,
) => mudancasDaFicha({ dia: ficha, sessao, feitas, iniciadaEm: 100 })

describe('mudancasDaFicha', () => {
  const e1 = e('e1', 'supino', 'p1')
  const e2 = e('e2', 'crucifixo', 'p2')
  const e3 = e('e3', 'triceps', 'p3')
  const f1 = f('e1', 'supino')
  const f2 = f('e2', 'crucifixo')
  const f3 = f('e3', 'triceps')

  it('treino igual à ficha não tem mudança', () => {
    expect(comparar([e1, e2, e3], [f1, f2, f3])).toEqual([])
  })

  it('só exercícios por fazer não perguntam nada', () => {
    expect(comparar([e1, e2, e3], [f1])).toEqual([])
  })

  it('acha a troca com série feita do exercício novo', () => {
    expect(comparar([e('e1', 'inclinado', 'p1'), e2, e3], [f('e1', 'inclinado'), f2, f3])).toEqual([
      {
        tipo: 'troca',
        prescritoId: 'p1',
        de: 'supino',
        para: 'inclinado',
        exercicioSessaoId: 'e1',
      },
    ])
  })

  it('ignora a troca se só há séries do exercício antigo', () => {
    expect(comparar([e('e1', 'inclinado', 'p1'), e2, e3], [f1, f2, f3])).toEqual([])
  })

  it('remover e adicionar: um sai e o outro entra', () => {
    expect(comparar([e1, e3, e('e4', 'voador', null)], [f1, f3, f('e4', 'voador')])).toEqual([
      { tipo: 'entra', exercicioId: 'voador', exercicioSessaoId: 'e4' },
      { tipo: 'sai', prescritoId: 'p2', exercicioId: 'crucifixo', removido: true },
    ])
  })

  it('pular um exercício e fazer outro: o pulado aparece como não feito', () => {
    expect(comparar([e1, e2, e3, e('e4', 'voador', null)], [f1, f3, f('e4', 'voador')])).toEqual([
      { tipo: 'entra', exercicioId: 'voador', exercicioSessaoId: 'e4' },
      { tipo: 'sai', prescritoId: 'p2', exercicioId: 'crucifixo', removido: false },
    ])
  })

  it('remover e adicionar de novo o mesmo exercício não é mudança', () => {
    expect(comparar([e1, e3, e('e4', 'crucifixo', null)], [f1, f3, f('e4', 'crucifixo')])).toEqual(
      [],
    )
  })

  it('exercício adicionado sem série feita não entra', () => {
    expect(comparar([e1, e2, e3, e('e4', 'voador', null)], [f1, f2, f3])).toEqual([])
  })

  it('exercício posto na ficha depois do começo do treino não conta como removido', () => {
    expect(comparar([e1, e2, e3], [f1, f2, f3], [...dia, p('p4', 'voador', null, 200)])).toEqual([])
  })
})

describe('planejarDia', () => {
  const troca: MudancaFicha = {
    tipo: 'troca',
    prescritoId: 'p1',
    de: 'supino',
    para: 'inclinado',
    exercicioSessaoId: 'e1',
  }
  const sai: MudancaFicha = {
    tipo: 'sai',
    prescritoId: 'p2',
    exercicioId: 'crucifixo',
    removido: true,
  }
  const entra: MudancaFicha = { tipo: 'entra', exercicioId: 'voador', exercicioSessaoId: 'e4' }
  const sessao = [e('e1', 'inclinado', 'p1'), e('e4', 'voador', null), e('e3', 'triceps', 'p3')]

  it('aplica no próprio dia, com o novo na posição do treino', () => {
    expect(
      planejarDia({ origem: dia, destino: dia, sessao, mudancas: [troca, entra, sai] }),
    ).toEqual({
      trocas: [{ prescritoId: 'p1', exercicioSessaoId: 'e1' }],
      saem: ['p2'],
      ordem: [{ prescritoId: 'p1' }, { exercicioSessaoId: 'e4' }, { prescritoId: 'p3' }],
    })
  })

  it('em outra semana, acha os exercícios pelo cadastro', () => {
    const destino = [p('q3', 'triceps'), p('q1', 'supino'), p('q2', 'crucifixo')]
    expect(planejarDia({ origem: dia, destino, sessao, mudancas: [troca, entra, sai] })).toEqual({
      trocas: [{ prescritoId: 'q1', exercicioSessaoId: 'e1' }],
      saem: ['q2'],
      ordem: [{ prescritoId: 'q3' }, { prescritoId: 'q1' }, { exercicioSessaoId: 'e4' }],
    })
  })

  it('em outra semana, ignora o que falta e não repete o que já existe', () => {
    const destino = [p('q3', 'triceps'), p('q4', 'voador')]
    expect(planejarDia({ origem: dia, destino, sessao, mudancas: [troca, entra, sai] })).toEqual({
      trocas: [],
      saem: [],
      ordem: [{ prescritoId: 'q3' }, { prescritoId: 'q4' }],
    })
  })

  it('exercício repetido no dia: troca o da mesma vez', () => {
    const origem = [p('p1', 'supino'), p('p2', 'supino')]
    const destino = [p('q1', 'supino'), p('q2', 'supino')]
    const plano = planejarDia({
      origem,
      destino,
      sessao: [e('e1', 'supino', 'p1'), e('e2', 'inclinado', 'p2')],
      mudancas: [{ ...troca, prescritoId: 'p2', exercicioSessaoId: 'e2' }],
    })
    expect(plano.trocas).toEqual([{ prescritoId: 'q2', exercicioSessaoId: 'e2' }])
  })

  it('o novo não entra no meio de um superset', () => {
    const origem = [p('p1', 'supino', 'A'), p('p2', 'crucifixo', 'A'), p('p3', 'triceps')]
    const { ordem } = planejarDia({ origem, destino: origem, sessao, mudancas: [entra] })
    expect(ordem).toEqual([
      { prescritoId: 'p1' },
      { prescritoId: 'p2' },
      { exercicioSessaoId: 'e4' },
      { prescritoId: 'p3' },
    ])
  })
})
