// Treino do dia do programa ativo (S2.6, ADR-0035). Funções puras: recebem a estrutura e o horário.
import {
  DiaSemana,
  diaSemanaDe,
  indiceSemanaAtual,
  indiceSemanaSeguinte,
  type DiaTreino,
  type Programa,
  type SemanaPrograma,
} from '@gymbro/shared'

const ordemDiaSemana = DiaSemana.options

export type ProximoTreino = {
  dia: DiaTreino
  /** Índice da semana do programa em que o próximo treino cai (0 = semana 1). */
  indiceSemana: number
  /** O próximo treino é na semana que vem (depois do domingo). */
  semanaQueVem: boolean
}

export type PlanoDeHoje = {
  /** Índice da semana atual (0 = semana 1). */
  indiceSemana: number
  semana: SemanaPrograma | undefined
  /** Dias da semana atual, na ordem da semana. */
  dias: DiaTreino[]
  /** Dia cujo dia da semana é hoje; `null` em dia de descanso ou no rodízio. */
  hoje: DiaTreino | null
  /** Próximo treino depois de hoje (em dia de descanso ou com o treino de hoje feito, ADR-0042). */
  proximo: ProximoTreino | null
  /** Nenhum dia tem dia da semana fixo: não dá para saber qual é o de hoje (ADR-0028). */
  rodizio: boolean
}

/**
 * Qual é o treino de hoje: o dia da semana atual do programa cujo dia da semana é hoje. Se houver dois no mesmo
 * dia, vale o primeiro. Em dia de descanso, aponta o próximo treino, que pode cair na semana seguinte.
 * `diasPorSemana` deve vir com os dias já ordenados (`ordenarDias`).
 */
export function planoDeHoje(
  semanas: SemanaPrograma[],
  diasPorSemana: Map<string, DiaTreino[]>,
  programa: Pick<Programa, 'inicioEm' | 'repetirDesde'>,
  agora: number = Date.now(),
): PlanoDeHoje {
  const indiceSemana = indiceSemanaAtual(programa, semanas.length, agora)
  const semana = semanas[indiceSemana]
  const dias = semana ? (diasPorSemana.get(semana.id) ?? []) : []
  const comDia = dias.filter((d) => d.diaSemana !== null)
  if (comDia.length === 0)
    return { indiceSemana, semana, dias, hoje: null, proximo: null, rodizio: dias.length > 0 }

  const diaDeHoje = diaSemanaDe(new Date(agora))
  const hoje = comDia.find((d) => d.diaSemana === diaDeHoje) ?? null
  const proximo = proximoDepoisDeHoje(
    semanas,
    diasPorSemana,
    indiceSemana,
    programa.repetirDesde,
    comDia,
    diaDeHoje,
  )
  return { indiceSemana, semana, dias, hoje, proximo, rodizio: false }
}

/** O primeiro treino com dia fixo depois de hoje: ainda nesta semana ou, depois do domingo, na seguinte. */
function proximoDepoisDeHoje(
  semanas: SemanaPrograma[],
  diasPorSemana: Map<string, DiaTreino[]>,
  indiceSemana: number,
  repetirDesde: number,
  comDia: DiaTreino[],
  diaDeHoje: DiaSemana,
): ProximoTreino | null {
  const posicao = (d: DiaTreino) => (d.diaSemana ? ordemDiaSemana.indexOf(d.diaSemana) : -1)
  const posicaoHoje = ordemDiaSemana.indexOf(diaDeHoje)
  const aindaEstaSemana = comDia.find((d) => posicao(d) > posicaoHoje)
  if (aindaEstaSemana) return { dia: aindaEstaSemana, indiceSemana, semanaQueVem: false }

  // Acabaram os treinos desta semana: o próximo é o primeiro com dia fixo da semana seguinte do programa.
  const indiceSeguinte = indiceSemanaSeguinte(indiceSemana, repetirDesde, semanas.length)
  const seguinte = semanas[indiceSeguinte]
  const primeiro = seguinte
    ? (diasPorSemana.get(seguinte.id) ?? []).find((d) => d.diaSemana !== null)
    : undefined
  return primeiro ? { dia: primeiro, indiceSemana: indiceSeguinte, semanaQueVem: true } : null
}
