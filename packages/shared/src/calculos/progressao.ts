// Sugestão de carga pela regra de progressão (S4.3, ADR-0046): e1RM atual, progressão dupla e carga pelo RPE alvo
// ou pelo % do 1RM. Funções puras; a web junta os dados e decide a ordem da sugestão.
import type { ModoCarga, TipoSerie } from '../modelo/catalogos'
import { baseRecorde, cargaDoMovimento, type SerieCalculo } from './carga'
import { e1rmSerie, percentualRts } from './e1rm'

const DIA_MS = 24 * 60 * 60 * 1000

/** Janela do e1RM atual (ADR-0046). */
export const JANELA_E1RM_DIAS = 28

/** Uma série do histórico do exercício, com a sessão e a hora. */
export type SerieHistorico = SerieCalculo & { sessaoId: string; concluidaEm: number }

/**
 * e1RM atual do exercício (ADR-0046), na carga do movimento: o maior e1RM das séries dos últimos 28 dias antes de
 * `inicioEm`, na base de `modoCarga`, fora a sessão `sessaoId`. Sem série nesse período, o maior da última sessão
 * que teve um. `null` se não há nenhum.
 */
export function e1rmAtual(
  historico: SerieHistorico[],
  { sessaoId, inicioEm, modoCarga }: { sessaoId: string; inicioEm: number; modoCarga: ModoCarga },
): number | null {
  const base = baseRecorde(modoCarga)
  const comE1rm = historico.flatMap((s) => {
    if (s.sessaoId === sessaoId || s.concluidaEm >= inicioEm || baseRecorde(s.modoCarga) !== base)
      return []
    const e1rm = e1rmSerie(s)
    return e1rm === null ? [] : [{ s, e1rm }]
  })
  if (comE1rm.length === 0) return null
  const desde = inicioEm - JANELA_E1RM_DIAS * DIA_MS
  const naJanela = comE1rm.filter((x) => x.s.concluidaEm >= desde)
  if (naJanela.length > 0) return Math.max(...naJanela.map((x) => x.e1rm))
  const ultima = comE1rm.reduce((a, b) => (b.s.concluidaEm > a.s.concluidaEm ? b : a)).s.sessaoId
  return Math.max(...comE1rm.filter((x) => x.s.sessaoId === ultima).map((x) => x.e1rm))
}

/** Sessão de referência da progressão dupla: a mais recente com o exercício, fora as ignoradas (atual, deload). */
export function sessaoDeReferencia<S extends SerieHistorico>(
  historico: S[],
  ignorar: (sessaoId: string) => boolean,
): S[] {
  let ultima: S | undefined
  for (const s of historico)
    if (!ignorar(s.sessaoId) && (!ultima || s.concluidaEm > ultima.concluidaEm)) ultima = s
  return ultima ? historico.filter((s) => s.sessaoId === ultima.sessaoId) : []
}

/** Carga do movimento levada ao modo de carga do exercício: por lado é a metade. */
function noModo(cargaMovimento: number, modoCarga: ModoCarga): number {
  return modoCarga === 'por_lado' ? cargaMovimento / 2 : cargaMovimento
}

/** Carga para `reps` no RPE alvo pelo e1RM atual (tabela RTS), no modo do exercício; `null` fora da tabela. */
export function cargaPorRpe(
  e1rmKg: number,
  reps: number,
  rpeAlvo: number,
  modoCarga: ModoCarga,
  arredondar: (kg: number) => number,
): number | null {
  const pct = percentualRts(reps, rpeAlvo)
  return pct === null ? null : arredondar(noModo((e1rmKg * pct) / 100, modoCarga))
}

/** Carga para o % do 1RM pelo e1RM atual, no modo do exercício. */
export function cargaPorPercentual(
  e1rmKg: number,
  percentual: number,
  modoCarga: ModoCarga,
  arredondar: (kg: number) => number,
): number {
  return arredondar(noModo((e1rmKg * percentual) / 100, modoCarga))
}

/** O que a progressão dupla diz da série. */
export type AlvoSerie = { cargaKg: number; reps: number }

export type MotivoProgressao =
  /** Todas as séries chegaram ao topo; `topo` é `null` se as faixas têm topos diferentes. */
  | { tipo: 'subiu'; topo: number | null; repsFixas: boolean; incrementoKg: number }
  | { tipo: 'manteve'; topo: number | null }
  | { tipo: 'rpe'; e1rmKg: number }
  | { tipo: 'percentual'; e1rmKg: number }
  | { tipo: 'deload' }

export type ProgressaoDupla = {
  /** Por posição no plano; só as séries de trabalho com par na referência. */
  alvos: Map<number, AlvoSerie>
  motivo: Extract<MotivoProgressao, { tipo: 'subiu' | 'manteve' }>
}

/**
 * Progressão dupla (ADR-0046). As séries que não são aquecimento do plano e da referência formam pares pela ordem
 * (a 1ª com a 1ª), para o aquecimento gerado num dos treinos não desalinhar. Se todas as séries com par chegaram
 * ao topo da faixa, a carga sobe o incremento e as reps voltam ao mínimo; senão, a carga fica e as reps ganham 1,
 * até o topo. `null` sem par nenhum ou com a referência em outra base (unilateral × bilateral).
 */
export function progressaoDupla(
  plano: { tipo: TipoSerie; repsMin: number; repsMax: number }[],
  referencia: (SerieCalculo & { ordem: number })[],
  {
    modoCarga,
    incrementoKg,
    arredondar,
  }: { modoCarga: ModoCarga; incrementoKg: number; arredondar: (kg: number) => number },
): ProgressaoDupla | null {
  const ref = referencia.filter((s) => s.tipo !== 'aquecimento').sort((a, b) => a.ordem - b.ordem)
  if (ref.some((s) => baseRecorde(s.modoCarga) !== baseRecorde(modoCarga))) return null
  const pares: { indice: number; repsMin: number; repsMax: number; ref: (typeof ref)[number] }[] =
    []
  let n = 0
  plano.forEach((p, indice) => {
    if (p.tipo === 'aquecimento') return
    const r = ref[n++]
    if (r) pares.push({ indice, repsMin: p.repsMin, repsMax: p.repsMax, ref: r })
  })
  if (pares.length === 0) return null

  const subiu = pares.every((p) => p.ref.reps >= p.repsMax)
  const topos = new Set(pares.map((p) => p.repsMax))
  const topo = topos.size === 1 ? pares[0]!.repsMax : null
  const alvos = new Map<number, AlvoSerie>()
  for (const p of pares) {
    const carga = noModo(cargaDoMovimento(p.ref), modoCarga)
    alvos.set(
      p.indice,
      subiu
        ? { cargaKg: arredondar(carga + incrementoKg), reps: p.repsMin }
        : { cargaKg: carga, reps: Math.min(p.repsMax, p.ref.reps + 1) },
    )
  }
  return {
    alvos,
    motivo: subiu
      ? {
          tipo: 'subiu',
          topo,
          repsFixas: pares.every((p) => p.repsMin === p.repsMax),
          incrementoKg,
        }
      : { tipo: 'manteve', topo },
  }
}
