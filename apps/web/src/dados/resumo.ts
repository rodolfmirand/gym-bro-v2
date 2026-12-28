// Resumo do treino finalizado (S3.6, ADR-0042). Funções puras: recebem a sessão e as séries feitas.
import {
  tonelagemSerie,
  totaisAerobicos,
  type AerobicoExecutado,
  type Exercicio,
  type ExercicioSessao,
  type SerieExecutada,
  type Sessao,
} from '@gymbro/shared'
import { resumoUltimaVez } from './execucao'

/** Última série há mais que isto: a sessão foi esquecida aberta e termina nessa série (ADR-0042). */
export const ESQUECIDA_MS = 60 * 60 * 1000

/** Quando o treino termina: agora, ou a última série ou aeróbico se foi há mais de uma hora (sessão esquecida). */
export function terminoDaSessao(
  feitas: Pick<SerieExecutada, 'concluidaEm'>[],
  agora: number,
): { terminadaEm: number; esquecida: boolean } {
  const ultima = Math.max(...feitas.map((s) => s.concluidaEm))
  if (feitas.length > 0 && agora - ultima > ESQUECIDA_MS)
    return { terminadaEm: ultima, esquecida: true }
  return { terminadaEm: agora, esquecida: false }
}

/** "45 min" ou, a partir de uma hora, "1:05" (ADR-0036). */
export function formatarDuracao(ms: number): string {
  const minutos = Math.max(0, Math.round(ms / 60000))
  if (minutos < 60) return `${minutos} min`
  return `${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, '0')}`
}

export type ResumoExercicio = {
  exercicioSessao: ExercicioSessao
  exercicio: Exercicio | undefined
  /** Séries de trabalho no formato da "última vez"; `null` se só houve aquecimento. */
  texto: string | null
  tonelagemKg: number
  /** O aeróbico feito (ADR-0068); `null` em musculação. */
  aerobico: AerobicoExecutado | null
}

export type ResumoSessao = {
  duracaoMs: number
  /** Séries de trabalho feitas (sem o aquecimento). */
  series: number
  /** Tonelagem das séries de trabalho. */
  tonelagemKg: number
  /** Tempo e distância dos aeróbicos; `null` se não houve nenhum. */
  aerobicos: { duracaoSegundos: number; distanciaMetros: number } | null
  /** Exercícios feitos (com alguma série ou aeróbico), na ordem da sessão. */
  exercicios: ResumoExercicio[]
}

/**
 * Duração do treino: do começo ao fim, mas nunca menor que os aeróbicos, que podem ser digitados depois de feitos
 * (ADR-0068).
 */
export function duracaoDoTreino(
  sessao: Pick<Sessao, 'iniciadaEm' | 'terminadaEm'>,
  aerobicos: Pick<AerobicoExecutado, 'duracaoSegundos' | 'distanciaMetros'>[],
  agora: number = Date.now(),
): number {
  return Math.max(
    (sessao.terminadaEm ?? agora) - sessao.iniciadaEm,
    totaisAerobicos(aerobicos).duracaoSegundos * 1000,
  )
}

export function resumoSessao(
  sessao: Pick<Sessao, 'iniciadaEm' | 'terminadaEm'>,
  exercicios: {
    exercicioSessao: ExercicioSessao
    exercicio: Exercicio | undefined
    feitas: SerieExecutada[]
    aerobico: AerobicoExecutado | null
  }[],
  agora: number = Date.now(),
): ResumoSessao {
  let series = 0
  let tonelagemKg = 0
  const lista: ResumoExercicio[] = []
  const aerobicos = exercicios.flatMap((x) => x.aerobico ?? [])
  for (const { exercicioSessao, exercicio, feitas, aerobico } of exercicios) {
    if (feitas.length === 0 && !aerobico) continue
    const trabalho = feitas.filter((s) => s.tipo !== 'aquecimento')
    const tonelagem = trabalho.reduce((soma, s) => soma + tonelagemSerie(s), 0)
    series += trabalho.length
    tonelagemKg += tonelagem
    lista.push({
      exercicioSessao,
      exercicio,
      texto: resumoUltimaVez(trabalho),
      tonelagemKg: tonelagem,
      aerobico,
    })
  }
  return {
    duracaoMs: duracaoDoTreino(sessao, aerobicos, agora),
    series,
    tonelagemKg,
    aerobicos: aerobicos.length > 0 ? totaisAerobicos(aerobicos) : null,
    exercicios: lista,
  }
}
