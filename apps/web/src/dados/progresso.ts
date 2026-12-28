// Dados da aba Progresso (S4.5 e S4.6, ADR-0048 e ADR-0049): e1RM por sessão, tonelagem e séries por grupo
// muscular na semana. As contas ficam no shared (`e1rmPorSessao`, `tonelagemPorSemana`, `seriesPorGrupo`).
import {
  baseRecorde,
  e1rmAtual,
  e1rmPorSessao,
  inicioDaSemana,
  seriesPorGrupo,
  tonelagem,
  tonelagemPorSemana,
  type Exercicio,
  type GrupoMuscular,
  type PontoE1rm,
  type SerieExecutada,
  type TonelagemSemana,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from './banco'
import { historicoDoExercicio } from './recordes'
import { tituloSessao } from './sessoes'

const vivos = <T extends { deletedAt: number | null }>(lista: T[]) =>
  lista.filter((r) => r.deletedAt === null)

/** Filtro de período (ADR-0048). */
export type Periodo = '4s' | '3m' | '6m' | '1a' | 'tudo'
export const PERIODOS: { id: Periodo; rotulo: string; texto: string }[] = [
  { id: '4s', rotulo: '4 semanas', texto: 'em 4 semanas' },
  { id: '3m', rotulo: '3 meses', texto: 'em 3 meses' },
  { id: '6m', rotulo: '6 meses', texto: 'em 6 meses' },
  { id: '1a', rotulo: '1 ano', texto: 'em 1 ano' },
  { id: 'tudo', rotulo: 'Tudo', texto: 'desde o começo' },
]
export const PERIODO_PADRAO: Periodo = '3m'

/** Início do período: 4 semanas contam a semana atual e as 3 anteriores; os meses voltam no calendário. */
export function inicioDoPeriodo(periodo: Periodo, agora: number = Date.now()): number {
  if (periodo === 'tudo') return -Infinity
  if (periodo === '4s') {
    const d = inicioDaSemana(agora)
    d.setDate(d.getDate() - 21)
    return d.getTime()
  }
  const d = new Date(agora)
  d.setHours(0, 0, 0, 0)
  d.setMonth(d.getMonth() - { '3m': 3, '6m': 6, '1a': 12 }[periodo])
  return d.getTime()
}

/** Algum treino feito (não pulado)? Para o estado vazio da aba. */
export function useTemTreino(): boolean | undefined {
  return useLiveQuery(async () => {
    const s = await banco.sessoes.filter((x) => x.deletedAt === null && !x.pulada).first()
    return s !== undefined
  })
}

export type E1rmDoExercicio = {
  exercicio: Exercicio | undefined
  pontos: PontoE1rm<SerieExecutada>[]
  /** e1RM atual (ADR-0046); `null` sem nenhum. */
  atualKg: number | null
  /** Último ponto do período menos o primeiro; `null` com menos de dois pontos. */
  variacaoKg: number | null
}

/** e1RM por sessão do exercício no período, na base do modo de carga padrão dele (ADR-0048). */
export function useE1rmDoExercicio(
  exercicioId: string,
  periodo: Periodo,
): E1rmDoExercicio | undefined {
  return useLiveQuery(async () => {
    const [exercicio, historico] = await Promise.all([
      banco.exercicios.get(exercicioId),
      historicoDoExercicio(exercicioId),
    ])
    const modoCarga = exercicio?.modoCargaPadrao ?? 'total'
    const pontos = e1rmPorSessao(historico, baseRecorde(modoCarga), inicioDoPeriodo(periodo))
    const primeiro = pontos[0]
    const ultimo = pontos.at(-1)
    return {
      exercicio,
      pontos,
      atualKg: e1rmAtual(historico, { sessaoId: '', inicioEm: Date.now() + 1, modoCarga }),
      variacaoKg: primeiro && ultimo && pontos.length > 1 ? ultimo.e1rmKg - primeiro.e1rmKg : null,
    }
  }, [exercicioId, periodo])
}

/** Exercícios com alguma série registrada, por nome (para o "Outro" do card de e1RM). */
export function useExerciciosComHistorico(): Exercicio[] | undefined {
  return useLiveQuery(async () => {
    const ids = new Set<string>()
    await banco.seriesExecutadas.each((s) => {
      if (s.deletedAt === null && s.tipo !== 'aquecimento') ids.add(s.exercicioId)
    })
    const exercicios = await banco.exercicios.bulkGet([...ids])
    return exercicios
      .filter((e): e is Exercicio => e !== undefined)
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  })
}

export type TonelagemSessao = {
  sessaoId: string
  iniciadaEm: number
  titulo: string
  tonelagemKg: number
}

export type Tonelagens = {
  porSessao: TonelagemSessao[]
  porSemana: TonelagemSemana[]
}

/** Tonelagem por sessão e por semana no período (ADR-0048), sem os treinos pulados e os em andamento. */
export function useTonelagens(periodo: Periodo): Tonelagens | undefined {
  return useLiveQuery(async () => {
    const desde = inicioDoPeriodo(periodo)
    const agora = Date.now()
    const sessoes = vivos(
      await banco.sessoes
        .where('iniciadaEm')
        .between(Number.isFinite(desde) ? desde : 0, agora + 1)
        .toArray(),
    )
      .filter((s) => !s.pulada && s.terminadaEm !== null)
      .sort((a, b) => a.iniciadaEm - b.iniciadaEm)
    const [series, dias] = await Promise.all([
      banco.seriesExecutadas
        .where('sessaoId')
        .anyOf(sessoes.map((s) => s.id))
        .toArray(),
      banco.diasTreino.bulkGet(sessoes.map((s) => s.diaTreinoId ?? '')),
    ])
    const porId = new Map<string, SerieExecutada[]>()
    for (const s of vivos(series)) porId.set(s.sessaoId, [...(porId.get(s.sessaoId) ?? []), s])
    // Treino só de aeróbico não tem tonelagem: fica fora (ADR-0068).
    const soAerobico = new Set(
      vivos(
        await banco.aerobicosExecutados
          .where('sessaoId')
          .anyOf(sessoes.map((s) => s.id))
          .toArray(),
      ).flatMap((a) => (porId.has(a.sessaoId) ? [] : [a.sessaoId])),
    )
    const porSessao = sessoes.flatMap((s, i) =>
      soAerobico.has(s.id)
        ? []
        : [
            {
              sessaoId: s.id,
              iniciadaEm: s.iniciadaEm,
              titulo: tituloSessao(s.diaTreinoId ? dias[i] : undefined),
              tonelagemKg: tonelagem(porId.get(s.id) ?? []),
            },
          ],
    )
    const inicio = Number.isFinite(desde) ? desde : (sessoes[0]?.iniciadaEm ?? agora)
    return { porSessao, porSemana: tonelagemPorSemana(porSessao, inicio, agora) }
  }, [periodo])
}

/** Séries por grupo muscular na semana que começa em `inicioSemana` (ADR-0048), sem os treinos pulados. */
export function useVolumeDaSemana(inicioSemana: number): Map<GrupoMuscular, number> | undefined {
  return useLiveQuery(async () => {
    const fim = new Date(inicioSemana)
    fim.setDate(fim.getDate() + 7)
    const sessoes = vivos(
      await banco.sessoes.where('iniciadaEm').between(inicioSemana, fim.getTime()).toArray(),
    ).filter((s) => !s.pulada)
    const series = vivos(
      await banco.seriesExecutadas
        .where('sessaoId')
        .anyOf(sessoes.map((s) => s.id))
        .toArray(),
    )
    const ids = [...new Set(series.map((s) => s.exercicioId))]
    const exercicios = await banco.exercicios.bulkGet(ids)
    const musculos = new Map(exercicios.flatMap((e) => (e ? [[e.id, e] as const] : [])))
    return seriesPorGrupo(series, musculos)
  }, [inicioSemana])
}
