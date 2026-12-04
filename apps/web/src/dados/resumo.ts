// Resumo do treino finalizado (S3.6, ADR-0042). Funções puras: recebem a sessão e as séries feitas.
import type { Exercicio, ExercicioSessao, SerieExecutada, Sessao } from '@gymbro/shared'
import { resumoUltimaVez } from './execucao'

/** Última série há mais que isto: a sessão foi esquecida aberta e termina nessa série (ADR-0042). */
export const ESQUECIDA_MS = 60 * 60 * 1000

/**
 * Carga × reps da série pelo total movimentado (ADR-0024): `total` é a carga; `por_lado`, a carga dos dois lados;
 * `unilateral`, as reps dos dois lados.
 */
export function tonelagemSerie(s: Pick<SerieExecutada, 'cargaKg' | 'reps' | 'modoCarga'>): number {
  return s.cargaKg * s.reps * (s.modoCarga === 'total' ? 1 : 2)
}

/** Quando o treino termina: agora, ou a última série se ela foi há mais de uma hora (sessão esquecida). */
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
}

export type ResumoSessao = {
  duracaoMs: number
  /** Séries de trabalho feitas (sem o aquecimento). */
  series: number
  /** Tonelagem das séries de trabalho. */
  tonelagemKg: number
  /** Exercícios com ao menos uma série feita, na ordem da sessão. */
  exercicios: ResumoExercicio[]
}

export function resumoSessao(
  sessao: Pick<Sessao, 'iniciadaEm' | 'terminadaEm'>,
  exercicios: {
    exercicioSessao: ExercicioSessao
    exercicio: Exercicio | undefined
    feitas: SerieExecutada[]
  }[],
  agora: number = Date.now(),
): ResumoSessao {
  let series = 0
  let tonelagemKg = 0
  const lista: ResumoExercicio[] = []
  for (const { exercicioSessao, exercicio, feitas } of exercicios) {
    if (feitas.length === 0) continue
    const trabalho = feitas.filter((s) => s.tipo !== 'aquecimento')
    const tonelagem = trabalho.reduce((soma, s) => soma + tonelagemSerie(s), 0)
    series += trabalho.length
    tonelagemKg += tonelagem
    lista.push({
      exercicioSessao,
      exercicio,
      texto: resumoUltimaVez(trabalho),
      tonelagemKg: tonelagem,
    })
  }
  return {
    duracaoMs: (sessao.terminadaEm ?? agora) - sessao.iniciadaEm,
    series,
    tonelagemKg,
    exercicios: lista,
  }
}
