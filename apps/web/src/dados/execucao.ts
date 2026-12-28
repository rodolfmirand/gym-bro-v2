// Regras da tela de execução (S3.2, ADR-0038). Funções puras: recebem o plano e as séries feitas.
import {
  cargaPorPercentual,
  cargaPorRpe,
  type AerobicoExecutado,
  type ExercicioSessao,
  type ModoCarga,
  type SeriePrescrita,
  type SerieExecutada,
} from '@gymbro/shared'
import type { ProgressaoExercicio } from './progressao'

/** Um exercício da sessão com as séries feitas, por posição no plano (`SerieExecutada.ordem`). */
export type ExercicioEmExecucao = {
  exercicioSessao: ExercicioSessao
  feitas: Map<number, SerieExecutada>
  /** Só em aeróbico (ADR-0068): o registro feito, ou `null` se falta fazer. */
  aerobico?: AerobicoExecutado | null
}

/** Posição da primeira série planejada ainda não feita; `null` se todas foram feitas. Aeróbico pendente dá 0. */
export function primeiraPendente(e: ExercicioEmExecucao): number | null {
  if (e.aerobico !== undefined) return e.aerobico === null ? 0 : null
  for (let i = 0; i < e.exercicioSessao.series.length; i++) if (!e.feitas.has(i)) return i
  return null
}

const temPendente = (e: ExercicioEmExecucao) => primeiraPendente(e) !== null

/**
 * Exercício da vez: o primeiro (na ordem da sessão) com série pendente. Num superset, alterna entre os exercícios
 * do grupo: vai para o que tem menos séries feitas (no empate, o primeiro na ordem), então depois da série 1 do
 * A1 vem a série 1 do A2. `lista` deve estar na ordem da sessão.
 */
export function exercicioDaVez(lista: ExercicioEmExecucao[]): ExercicioEmExecucao | null {
  const primeiro = lista.find(temPendente)
  if (!primeiro) return null
  const grupo = primeiro.exercicioSessao.grupoSuperset
  if (grupo === null) return primeiro
  const doGrupo = lista.filter((e) => e.exercicioSessao.grupoSuperset === grupo && temPendente(e))
  return doGrupo.reduce((melhor, e) => (e.feitas.size < melhor.feitas.size ? e : melhor))
}

export type Sugestao = { cargaKg: number | null; reps: number }

/**
 * Carga e reps sugeridas para a série `indice` (ADR-0038, ordem do ADR-0046). Aquecimento com carga fixa sugere a
 * carga e as reps do plano (ADR-0041). Nas outras:
 * - reps: as da progressão dupla; senão, as da série anterior feita hoje, do mesmo tipo; senão, as da mesma série
 *   da última vez; senão, o mínimo da faixa da ficha;
 * - carga: a da série anterior feita hoje, do mesmo tipo (o ajuste que o usuário fez vale para as seguintes);
 *   senão, a da regra (progressão dupla ou RPE alvo); senão, o % do 1RM da ficha sobre o e1RM atual; senão, a carga
 *   fixa da ficha; senão, a da mesma série da última vez; senão, vazio.
 * `ultimaVez` são as séries do mesmo exercício na sessão anterior em que ele foi feito.
 */
export function sugestao(
  e: ExercicioEmExecucao,
  indice: number,
  ultimaVez: SerieExecutada[],
  progressao?: Pick<ProgressaoExercicio, 'dupla' | 'e1rmKg' | 'usaRpe' | 'arredondar'>,
): Sugestao {
  const plano = e.exercicioSessao.series[indice]
  if (!plano) return { cargaKg: null, reps: 0 }
  // Aquecimento com carga fixa (gerado, ADR-0041): cada série da rampa sugere a própria carga e reps.
  if (plano.tipo === 'aquecimento' && plano.cargaKg !== null)
    return { cargaKg: plano.cargaKg, reps: plano.repsMin }
  let anterior: SerieExecutada | undefined
  for (let i = indice - 1; i >= 0 && !anterior; i--) {
    const feita = e.feitas.get(i)
    if (feita && feita.tipo === plano.tipo) anterior = feita
  }
  const mesmaDaUltima = ultimaVez.find((s) => s.ordem === indice)
  const alvo = progressao?.dupla?.get(indice)
  const reps = alvo?.reps ?? anterior?.reps ?? mesmaDaUltima?.reps ?? plano.repsMin
  return {
    cargaKg:
      anterior?.cargaKg ??
      alvo?.cargaKg ??
      cargaPeloE1rm(plano, reps, e.exercicioSessao.modoCarga, progressao) ??
      plano.cargaKg ??
      mesmaDaUltima?.cargaKg ??
      null,
    reps,
  }
}

/** Carga pelo e1RM atual (ADR-0046): pelo RPE alvo, se a regra é essa; senão, pelo % do 1RM da ficha. */
function cargaPeloE1rm(
  plano: SeriePrescrita,
  reps: number,
  modoCarga: ModoCarga,
  progressao: Pick<ProgressaoExercicio, 'e1rmKg' | 'usaRpe' | 'arredondar'> | undefined,
): number | null {
  const e1rm = progressao?.e1rmKg ?? null
  if (!progressao || e1rm === null) return null
  if (progressao.usaRpe && plano.tipo !== 'aquecimento' && plano.rpeAlvo !== null) {
    const carga = cargaPorRpe(e1rm, reps, plano.rpeAlvo, modoCarga, progressao.arredondar)
    if (carga !== null) return carga
  }
  if (plano.percentual1RM !== null)
    return cargaPorPercentual(e1rm, plano.percentual1RM, modoCarga, progressao.arredondar)
  return null
}

const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })

/** "100 × 5" ou, com RPE, "100 × 5 @ 8,5" (ADR-0039). */
export function textoSerieFeita(s: Pick<SerieExecutada, 'cargaKg' | 'reps' | 'rpe'>): string {
  const rpe = s.rpe === null ? '' : ` @ ${numero.format(s.rpe)}`
  return `${numero.format(s.cargaKg)} × ${s.reps}${rpe}`
}

/** RPE de 6 a 10, de meio em meio ponto (ADR-0007). */
export const RPE_MIN = 6
export const RPE_MAX = 10

/** Arredonda um RPE digitado para o meio ponto; abaixo de 6 é "não informado" (`null`). */
export function normalizarRpe(valor: number | null): number | null {
  if (valor === null || !Number.isFinite(valor) || valor < RPE_MIN) return null
  return Math.min(RPE_MAX, Math.round(valor * 2) / 2)
}

/** Ponto de partida do stepper de RPE vazio: o alvo da série ou 8 (ADR-0039). */
export const rpeInicial = (alvo: number | null) => alvo ?? 8

/** "RIR 2 · alvo 8", "RIR 1,5", "alvo 8" ou `undefined`. */
export function detalheRpe(rpe: number | null, alvo: number | null): string | undefined {
  const partes = [
    rpe !== null && `RIR ${numero.format(10 - rpe)}`,
    alvo !== null && `alvo ${numero.format(alvo)}`,
  ].filter(Boolean)
  return partes.length > 0 ? partes.join(' · ') : undefined
}

/**
 * Número de cada série na tela (ADR-0039): só as que não são de aquecimento são numeradas (1, 2, 3…);
 * o aquecimento fica `null`.
 */
export function numerosDasSeries(series: Pick<SeriePrescrita, 'tipo'>[]): (number | null)[] {
  let n = 0
  return series.map((s) => (s.tipo === 'aquecimento' ? null : ++n))
}

/** Progresso do exercício, com o aquecimento à parte (ADR-0039). */
export function progresso(e: ExercicioEmExecucao): {
  feitas: number
  total: number
  aquecFeitas: number
  aquecTotal: number
} {
  const r = { feitas: 0, total: 0, aquecFeitas: 0, aquecTotal: 0 }
  e.exercicioSessao.series.forEach((s, i) => {
    const feita = e.feitas.has(i)
    if (s.tipo === 'aquecimento') {
      r.aquecTotal++
      if (feita) r.aquecFeitas++
    } else {
      r.total++
      if (feita) r.feitas++
    }
  })
  return r
}

/**
 * Resumo da última vez (ADR-0010): as séries que não são de aquecimento, na ordem ("100 × 5 · 100 × 5 · 95 × 6"),
 * com o RPE quando foi registrado ("100 × 5 @ 8", ADR-0039).
 * Diz "por lado" ou "cada lado" quando a carga não é o total (ADR-0024).
 */
export function resumoUltimaVez(series: SerieExecutada[]): string | null {
  const trabalho = series.filter((s) => s.tipo !== 'aquecimento').sort((a, b) => a.ordem - b.ordem)
  if (trabalho.length === 0) return null
  const modo: ModoCarga | undefined = trabalho[0]?.modoCarga
  const sufixo =
    modo === 'por_lado' ? ' (kg por lado)' : modo === 'unilateral' ? ' (cada lado)' : ''
  return trabalho.map(textoSerieFeita).join(' · ') + sufixo
}

/**
 * Exercício a abrir depois de concluir a série `ordem` de `exercicioSessaoId` (ADR-0038):
 * - num superset, o membro do grupo com série pendente e menos séries feitas (no empate, o primeiro na ordem);
 * - fora de superset, o mesmo exercício enquanto tiver série pendente;
 * - senão, `null`: a tela volta a seguir o exercício da vez.
 * Assim, quem abriu um exercício fora da ordem continua nele, e o superset alterna mesmo fora da vez.
 */
export function proximoAposConcluir(
  lista: ExercicioEmExecucao[],
  exercicioSessaoId: string,
  ordem: number,
): string | null {
  const ehAConcluida = (e: ExercicioEmExecucao, i: number) =>
    e.exercicioSessao.id === exercicioSessaoId && i === ordem
  const feitas = (e: ExercicioEmExecucao) =>
    e.exercicioSessao.series.filter((_, i) => e.feitas.has(i) || ehAConcluida(e, i)).length
  const pendente = (e: ExercicioEmExecucao) =>
    e.exercicioSessao.series.some((_, i) => !e.feitas.has(i) && !ehAConcluida(e, i))

  const atual = lista.find((e) => e.exercicioSessao.id === exercicioSessaoId)
  if (!atual) return null
  const grupo = atual.exercicioSessao.grupoSuperset
  if (grupo !== null) {
    const doGrupo = lista.filter((e) => e.exercicioSessao.grupoSuperset === grupo && pendente(e))
    if (doGrupo.length === 0) return null
    return doGrupo.reduce((melhor, e) => (feitas(e) < feitas(melhor) ? e : melhor)).exercicioSessao
      .id
  }
  return pendente(atual) ? atual.exercicioSessao.id : null
}

/** Descanso máximo depois de uma série de aquecimento (ADR-0040). */
export const DESCANSO_AQUECIMENTO = 60

/**
 * Segundos de descanso depois de concluir a série `ordem` de `exercicioSessaoId` (ADR-0040), ou `null` se não há
 * descanso:
 * - sem série pendente no treino depois desta, ou descanso de 0 s;
 * - num superset, enquanto a rodada não fecha: o próximo é outro exercício do grupo com menos séries feitas;
 * - aquecimento: 60 s, ou o descanso do exercício se for menor.
 */
export function descansoAposConcluir(
  lista: ExercicioEmExecucao[],
  exercicioSessaoId: string,
  ordem: number,
): number | null {
  const atual = lista.find((e) => e.exercicioSessao.id === exercicioSessaoId)
  const plano = atual?.exercicioSessao.series[ordem]
  if (!atual || !plano) return null
  const ehAConcluida = (e: ExercicioEmExecucao, i: number) =>
    e.exercicioSessao.id === exercicioSessaoId && i === ordem
  const feitas = (e: ExercicioEmExecucao) =>
    e.exercicioSessao.series.filter((_, i) => e.feitas.has(i) || ehAConcluida(e, i)).length
  const restaPendente = lista.some((e) =>
    e.exercicioSessao.series.some((_, i) => !e.feitas.has(i) && !ehAConcluida(e, i)),
  )
  if (!restaPendente) return null

  const grupo = atual.exercicioSessao.grupoSuperset
  const proximoId = proximoAposConcluir(lista, exercicioSessaoId, ordem)
  const proximo = lista.find((e) => e.exercicioSessao.id === proximoId)
  if (
    grupo !== null &&
    proximo &&
    proximo !== atual &&
    proximo.exercicioSessao.grupoSuperset === grupo &&
    feitas(proximo) < feitas(atual)
  )
    return null

  const segundos = atual.exercicioSessao.descansoSegundos
  const descanso =
    plano.tipo === 'aquecimento' ? Math.min(DESCANSO_AQUECIMENTO, segundos) : segundos
  return descanso > 0 ? descanso : null
}

/** "1:45", "0:05", "12:00". */
export function formatarTempo(segundos: number): string {
  const s = Math.max(0, Math.round(segundos))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Tempo de treino (ADR-0036): "mm:ss", e "h:mm:ss" a partir de uma hora. */
export function formatarCronometro(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${String(m).padStart(2, '0')}:${s}`
}
