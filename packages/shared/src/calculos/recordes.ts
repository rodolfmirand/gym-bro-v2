// Recordes (PRs) por exercício (S4.2, ADR-0045): 1RM real, e1RM, reps por carga e volume da sessão. Calculados a
// partir das séries registradas, sem gravar nada. Funções puras.
import type { TipoSerie } from '../modelo/catalogos'
import {
  baseRecorde,
  cargaDoMovimento,
  tonelagemSerie,
  type BaseRecorde,
  type SerieCalculo,
} from './carga'
import { e1rmSerie } from './e1rm'

/** Uma série do histórico de um exercício, com o que os recordes precisam. */
export type SerieRecorde = SerieCalculo & { id: string; sessaoId: string; concluidaEm: number }

/** Na ordem de importância do aviso (ADR-0045). */
export type TipoRecorde = 'um_rm' | 'e1rm' | 'reps' | 'volume'

export type Recorde = {
  tipo: TipoRecorde
  base: BaseRecorde
  /** 1RM, e1RM e volume em kg; reps, as reps. */
  valor: number
  /** O melhor antes desta série; `null` se não havia. */
  anterior: number | null
  /** Carga do movimento da série (recorde de reps). */
  cargaKg: number
}

/** Tolerância das comparações de carga, para 0,1 + 0,2 não virar recorde. */
const TOLERANCIA = 1e-6

/** Tipos fora dos recordes de 1RM, e1RM e reps: as reps vêm em blocos ou com pausas (ADR-0044). */
const FORA: ReadonlySet<TipoSerie> = new Set([
  'aquecimento',
  'drop_set',
  'rest_pause',
  'myo_reps',
  'cluster',
])

/** A série entra nos recordes de 1RM, e1RM e reps? (Sem limite de reps; o e1RM limita a 10 por conta própria.) */
export function entraEmRecorde(s: Pick<SerieCalculo, 'tipo' | 'reps'>): boolean {
  return !FORA.has(s.tipo) && s.reps >= 1
}

const maior = (valores: number[]) => (valores.length === 0 ? null : Math.max(...valores))

/** Tonelagem de cada sessão (sem o aquecimento). */
function tonelagemPorSessao(series: SerieRecorde[]): Map<string, number> {
  const porSessao = new Map<string, number>()
  for (const s of series)
    if (s.tipo !== 'aquecimento')
      porSessao.set(s.sessaoId, (porSessao.get(s.sessaoId) ?? 0) + tonelagemSerie(s))
  return porSessao
}

/**
 * Recordes que `serie` bateu no momento em que foi feita: comparada com as séries anteriores do mesmo exercício e
 * da mesma base (`historico` pode trazer todas; as posteriores e a própria são ignoradas). Na primeira sessão com
 * o exercício (naquela base), nada é recorde.
 */
export function recordesDaSerie(serie: SerieRecorde, historico: SerieRecorde[]): Recorde[] {
  if (serie.tipo === 'aquecimento') return []
  const base = baseRecorde(serie.modoCarga)
  const antes = historico.filter(
    (s) =>
      s.id !== serie.id &&
      s.concluidaEm < serie.concluidaEm &&
      s.tipo !== 'aquecimento' &&
      baseRecorde(s.modoCarga) === base,
  )
  if (!antes.some((s) => s.sessaoId !== serie.sessaoId)) return []

  const recordes: Recorde[] = []
  const carga = cargaDoMovimento(serie)
  const novo = (tipo: TipoRecorde, valor: number, anterior: number | null) =>
    recordes.push({ tipo, base, valor, anterior, cargaKg: carga })

  if (entraEmRecorde(serie)) {
    const elegiveis = antes.filter(entraEmRecorde)

    if (serie.reps === 1 && carga > 0) {
      const melhor = maior(
        elegiveis.filter((s) => s.reps === 1 && s.cargaKg > 0).map(cargaDoMovimento),
      )
      if (melhor === null || carga > melhor + TOLERANCIA) novo('um_rm', carga, melhor)
    }

    const e1rm = e1rmSerie(serie)
    if (e1rm !== null) {
      const melhor = maior(elegiveis.map(e1rmSerie).filter((v): v is number => v !== null))
      if (melhor === null || e1rm > melhor + TOLERANCIA) novo('e1rm', e1rm, melhor)
    }

    // Reps: mais do que qualquer série anterior com carga igual ou maior.
    const melhor = maior(
      elegiveis.filter((s) => cargaDoMovimento(s) >= carga - TOLERANCIA).map((s) => s.reps),
    )
    if (melhor === null || serie.reps > melhor) novo('reps', serie.reps, melhor)
  }

  // Volume: a série que faz a tonelagem desta sessão passar a maior de uma sessão anterior.
  const porSessao = tonelagemPorSessao(antes)
  const nestaAntes = porSessao.get(serie.sessaoId) ?? 0
  porSessao.delete(serie.sessaoId)
  const maiorAnterior = maior([...porSessao.values()]) ?? 0
  const nestaAgora = nestaAntes + tonelagemSerie(serie)
  if (nestaAgora > maiorAnterior + TOLERANCIA && nestaAntes <= maiorAnterior + TOLERANCIA)
    novo('volume', nestaAgora, maiorAnterior)

  return recordes
}

/** Os recordes de cada série do histórico (por id), no momento em que ela foi feita. Só séries com recorde. */
export function marcarRecordes(historico: SerieRecorde[]): Map<string, Recorde[]> {
  const marcados = new Map<string, Recorde[]>()
  for (const s of historico) {
    const recordes = recordesDaSerie(s, historico)
    if (recordes.length > 0) marcados.set(s.id, recordes)
  }
  return marcados
}

export type MelhorSerie = { serie: SerieRecorde; valor: number }

export type RecordesDaBase = {
  base: BaseRecorde
  /** Maior carga do movimento num single. */
  umRm: MelhorSerie | null
  e1rm: MelhorSerie | null
  /**
   * Maior carga por reps (de 1 a 12): para cada número de reps feito, a maior carga com aquele número de reps ou
   * mais. Linhas que outra com mais reps e a mesma carga já cobre ficam de fora. `valor` é a carga do movimento.
   */
  porReps: (MelhorSerie & { reps: number })[]
  /** Maior tonelagem de uma sessão; `serie` é a última série daquela sessão (para a data). */
  volume: MelhorSerie | null
}

/** Maior por `valor`; no empate, a mais antiga (quem chegou primeiro). */
function melhorDe(series: SerieRecorde[], valor: (s: SerieRecorde) => number | null) {
  let melhor: MelhorSerie | null = null
  for (const serie of [...series].sort((a, b) => a.concluidaEm - b.concluidaEm)) {
    const v = valor(serie)
    if (v !== null && (melhor === null || v > melhor.valor + TOLERANCIA))
      melhor = { serie, valor: v }
  }
  return melhor
}

/** Reps máximas da tabela de maior carga por reps. */
export const REPS_MAX_TABELA = 12

/** Os recordes atuais do exercício, por base (bilateral primeiro), para o detalhe do exercício (ADR-0045). */
export function recordesDoExercicio(historico: SerieRecorde[]): RecordesDaBase[] {
  const bases: BaseRecorde[] = ['bilateral', 'unilateral']
  return bases.flatMap((base) => {
    const daBase = historico.filter(
      (s) => s.tipo !== 'aquecimento' && baseRecorde(s.modoCarga) === base,
    )
    if (daBase.length === 0) return []
    const elegiveis = daBase.filter(entraEmRecorde)

    const umRm = melhorDe(
      elegiveis.filter((s) => s.reps === 1 && s.cargaKg > 0),
      cargaDoMovimento,
    )
    const e1rm = melhorDe(elegiveis, e1rmSerie)

    const repsFeitas = [...new Set(elegiveis.map((s) => s.reps))]
      .filter((r) => r <= REPS_MAX_TABELA)
      .sort((a, b) => a - b)
    const linhas = repsFeitas.flatMap((reps) => {
      const melhor = melhorDe(
        elegiveis.filter((s) => s.reps >= reps),
        cargaDoMovimento,
      )
      return melhor ? [{ ...melhor, reps }] : []
    })
    // A carga só cai com mais reps; a linha com a mesma carga da seguinte é coberta por ela.
    const porReps = linhas.filter(
      (l, i) => !(linhas[i + 1] && Math.abs(linhas[i + 1]!.valor - l.valor) <= TOLERANCIA),
    )

    const porSessao = tonelagemPorSessao(daBase)
    const ultimas = new Map<string, SerieRecorde>()
    for (const s of daBase) {
      const atual = ultimas.get(s.sessaoId)
      if (!atual || s.concluidaEm > atual.concluidaEm) ultimas.set(s.sessaoId, s)
    }
    const volume = melhorDe([...ultimas.values()], (s) => porSessao.get(s.sessaoId) || null)

    return [{ base, umRm, e1rm, porReps, volume }]
  })
}
