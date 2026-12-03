// Regras da tela de execução (S3.2, ADR-0038). Funções puras: recebem o plano e as séries feitas.
import type { ExercicioSessao, ModoCarga, SerieExecutada } from '@gymbro/shared'

/** Um exercício da sessão com as séries feitas, por posição no plano (`SerieExecutada.ordem`). */
export type ExercicioEmExecucao = {
  exercicioSessao: ExercicioSessao
  feitas: Map<number, SerieExecutada>
}

/** Posição da primeira série planejada ainda não feita; `null` se todas foram feitas. */
export function primeiraPendente(e: ExercicioEmExecucao): number | null {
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
 * Carga e reps sugeridas para a série `indice` (ADR-0038), até a regra de progressão assumir (Sprint 4):
 * - carga: a da série anterior feita hoje, do mesmo tipo; senão, a carga fixa da ficha; senão, a da mesma série
 *   da última vez; senão, vazio;
 * - reps: as da série anterior feita hoje, do mesmo tipo; senão, as da mesma série da última vez; senão, o
 *   mínimo da faixa da ficha.
 * `ultimaVez` são as séries do mesmo exercício na sessão anterior em que ele foi feito.
 */
export function sugestao(
  e: ExercicioEmExecucao,
  indice: number,
  ultimaVez: SerieExecutada[],
): Sugestao {
  const plano = e.exercicioSessao.series[indice]
  if (!plano) return { cargaKg: null, reps: 0 }
  let anterior: SerieExecutada | undefined
  for (let i = indice - 1; i >= 0 && !anterior; i--) {
    const feita = e.feitas.get(i)
    if (feita && feita.tipo === plano.tipo) anterior = feita
  }
  const mesmaDaUltima = ultimaVez.find((s) => s.ordem === indice)
  return {
    cargaKg: anterior?.cargaKg ?? plano.cargaKg ?? mesmaDaUltima?.cargaKg ?? null,
    reps: anterior?.reps ?? mesmaDaUltima?.reps ?? plano.repsMin,
  }
}

const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })

/** "100 × 5": carga e reps de uma série feita. */
export function textoSerieFeita(s: Pick<SerieExecutada, 'cargaKg' | 'reps'>): string {
  return `${numero.format(s.cargaKg)} × ${s.reps}`
}

/**
 * Resumo da última vez (ADR-0010): as séries que não são de aquecimento, na ordem ("100 × 5 · 100 × 5 · 95 × 6").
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
