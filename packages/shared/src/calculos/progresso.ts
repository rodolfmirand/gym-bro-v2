// Séries dos gráficos de progresso (S4.5, ADR-0048): e1RM por sessão e tonelagem por semana. Funções puras.
import { inicioDaSemana } from '../modelo/programa'
import { baseRecorde, type BaseRecorde } from './carga'
import { e1rmSerie } from './e1rm'
import type { SerieHistorico } from './progressao'

export type PontoE1rm<S extends SerieHistorico = SerieHistorico> = {
  sessaoId: string
  /** Quando a primeira série da sessão foi feita. */
  data: number
  /** Maior e1RM da sessão, na carga do movimento. */
  e1rmKg: number
  /** A série que deu esse e1RM. */
  serie: S
}

/**
 * Um ponto por sessão com o maior e1RM dela (ADR-0048), na base `base`, da mais antiga para a mais recente.
 * Sessões sem série com e1RM ficam de fora. `desde` corta as sessões anteriores (filtro de período).
 */
export function e1rmPorSessao<S extends SerieHistorico>(
  historico: S[],
  base: BaseRecorde,
  desde = -Infinity,
): PontoE1rm<S>[] {
  const porSessao = new Map<string, PontoE1rm<S>>()
  const inicio = new Map<string, number>()
  for (const s of historico) {
    inicio.set(s.sessaoId, Math.min(inicio.get(s.sessaoId) ?? Infinity, s.concluidaEm))
    if (baseRecorde(s.modoCarga) !== base) continue
    const e1rm = e1rmSerie(s)
    if (e1rm === null) continue
    const atual = porSessao.get(s.sessaoId)
    if (!atual || e1rm > atual.e1rmKg)
      porSessao.set(s.sessaoId, { sessaoId: s.sessaoId, data: 0, e1rmKg: e1rm, serie: s })
  }
  return [...porSessao.values()]
    .map((p) => ({ ...p, data: inicio.get(p.sessaoId) ?? p.serie.concluidaEm }))
    .filter((p) => p.data >= desde)
    .sort((a, b) => a.data - b.data)
}

export type TonelagemSemana = {
  /** Meia-noite da segunda-feira da semana. */
  inicio: number
  tonelagemKg: number
  treinos: number
}

/**
 * Tonelagem por semana (de segunda a domingo, ADR-0028), de `desde` até `ate`, com as semanas sem treino em zero
 * (ADR-0048). `sessoes` traz o início e a tonelagem de cada treino (sem os pulados).
 */
export function tonelagemPorSemana(
  sessoes: { iniciadaEm: number; tonelagemKg: number }[],
  desde: number,
  ate: number,
): TonelagemSemana[] {
  const semanas: TonelagemSemana[] = []
  const indice = new Map<number, TonelagemSemana>()
  const cursor = inicioDaSemana(desde)
  const fim = inicioDaSemana(ate).getTime()
  while (cursor.getTime() <= fim) {
    const semana = { inicio: cursor.getTime(), tonelagemKg: 0, treinos: 0 }
    semanas.push(semana)
    indice.set(semana.inicio, semana)
    // setDate (e não somar milissegundos) por causa do horário de verão.
    cursor.setDate(cursor.getDate() + 7)
  }
  for (const s of sessoes) {
    const semana = indice.get(inicioDaSemana(s.iniciadaEm).getTime())
    if (!semana) continue
    semana.tonelagemKg += s.tonelagemKg
    semana.treinos++
  }
  return semanas
}
