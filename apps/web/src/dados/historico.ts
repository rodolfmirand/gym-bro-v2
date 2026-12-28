// Histórico (S4.4, ADR-0047): os últimos treinos (ADR-0057), as sessões de um mês com os números, as marcas do
// calendário e o histórico de um exercício por sessão.
import {
  marcarRecordes,
  totaisAerobicos,
  type AerobicoExecutado,
  tonelagem,
  type SerieExecutada,
  type Sessao,
  inicioDaSemana,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from './banco'
import { resumoUltimaVez } from './execucao'
import { historicoDoExercicio } from './recordes'
import { duracaoDoTreino } from './resumo'
import { tituloSessao } from './sessoes'

const vivos = <T extends { deletedAt: number | null }>(lista: T[]) =>
  lista.filter((r) => r.deletedAt === null)

/** Marca de um dia no calendário. Um dia com treino e pulo conta como treinado. */
export type MarcaDia = 'treino' | 'deload' | 'pulado'

export type ItemHistorico = {
  sessao: Sessao
  /** "Treino A", "Treino livre". */
  titulo: string
  programa: string | null
  /** Duração, séries de trabalho, tonelagem e distância dos aeróbicos; `null` em treino pulado ou em andamento. */
  numeros: {
    duracaoMs: number
    series: number
    tonelagemKg: number
    /** `null` se não houve aeróbico (ADR-0068). */
    aerobicos: { duracaoSegundos: number; distanciaMetros: number } | null
  } | null
}

export type HistoricoDoMes = {
  /** Da mais recente para a mais antiga. */
  itens: ItemHistorico[]
  /** Por dia do mês (1 a 31). */
  marcas: Map<number, MarcaDia>
  /** Há alguma sessão em qualquer mês? (para o estado vazio da aba). */
  algumaVez: boolean
}

/** A marca do dia pelas sessões dele: treino normal > deload > pulado (ADR-0047). */
export function marcaDoDia(sessoes: Pick<Sessao, 'pulada' | 'deload'>[]): MarcaDia | null {
  const feitas = sessoes.filter((s) => !s.pulada)
  if (feitas.some((s) => !s.deload)) return 'treino'
  if (feitas.length > 0) return 'deload'
  return sessoes.length > 0 ? 'pulado' : null
}

/**
 * As semanas do mês (`mes` de 0 a 11) no calendário, de segunda a domingo (ADR-0028): cada semana tem 7 datas;
 * as de fora do mês são `null`.
 */
export function semanasDoMes(ano: number, mes: number): (Date | null)[][] {
  const primeiro = new Date(ano, mes, 1)
  const cursor = inicioDaSemana(primeiro.getTime())
  const semanas: (Date | null)[][] = []
  while (semanas.length === 0 || cursor.getMonth() === mes) {
    const semana: (Date | null)[] = []
    for (let i = 0; i < 7; i++) {
      semana.push(cursor.getMonth() === mes ? new Date(cursor) : null)
      cursor.setDate(cursor.getDate() + 1)
    }
    semanas.push(semana)
  }
  return semanas
}

/** Itens da lista (título, programa e números) das sessões, na ordem dada. */
async function montarItens(sessoes: Sessao[]): Promise<ItemHistorico[]> {
  const ids = sessoes.map((s) => s.id)
  const [series, aerobicos, dias, programas] = await Promise.all([
    banco.seriesExecutadas.where('sessaoId').anyOf(ids).toArray(),
    banco.aerobicosExecutados.where('sessaoId').anyOf(ids).toArray(),
    banco.diasTreino.bulkGet(sessoes.map((s) => s.diaTreinoId ?? '')),
    banco.programas.bulkGet(sessoes.map((s) => s.programaId ?? '')),
  ])
  const porSessao = new Map<string, SerieExecutada[]>()
  for (const s of vivos(series))
    porSessao.set(s.sessaoId, [...(porSessao.get(s.sessaoId) ?? []), s])

  const aerobicosPorSessao = new Map<string, AerobicoExecutado[]>()
  for (const a of vivos(aerobicos))
    aerobicosPorSessao.set(a.sessaoId, [...(aerobicosPorSessao.get(a.sessaoId) ?? []), a])
  const idsAerobicos = [...new Set(aerobicos.map((a) => a.exercicioId))]
  const cadastro = await banco.exercicios.bulkGet(idsAerobicos)
  const nomes = new Map(cadastro.flatMap((e) => (e ? [[e.id, e.nome] as const] : [])))

  return sessoes.map((sessao, i): ItemHistorico => {
    const feitas = porSessao.get(sessao.id) ?? []
    const doTreino = aerobicosPorSessao.get(sessao.id) ?? []
    return {
      sessao,
      titulo: tituloSessao(
        sessao.diaTreinoId ? dias[i] : undefined,
        feitas.length === 0 && sessao.terminadaEm !== null
          ? doTreino.flatMap((a) => nomes.get(a.exercicioId) ?? [])
          : [],
      ),
      programa: programas[i]?.nome ?? null,
      numeros:
        sessao.pulada || sessao.terminadaEm === null
          ? null
          : {
              duracaoMs: duracaoDoTreino(sessao, doTreino),
              series: feitas.filter((s) => s.tipo !== 'aquecimento').length,
              tonelagemKg: tonelagem(feitas),
              aerobicos: doTreino.length > 0 ? totaisAerobicos(doTreino) : null,
            },
    }
  })
}

export type UltimosTreinos = {
  /** Do mais recente para o mais antigo. */
  itens: ItemHistorico[]
  /** Há treinos além dos `limite` carregados? */
  haMais: boolean
}

/** Os últimos `limite` treinos de todos os meses (ADR-0057); `undefined` enquanto carrega. */
export function useUltimosTreinos(limite: number): UltimosTreinos | undefined {
  return useLiveQuery(async () => {
    const sessoes = await banco.sessoes
      .orderBy('iniciadaEm')
      .reverse()
      .filter((s) => s.deletedAt === null)
      .limit(limite + 1)
      .toArray()
    return { itens: await montarItens(sessoes.slice(0, limite)), haMais: sessoes.length > limite }
  }, [limite])
}

/** Sessões do mês (`mes` de 0 a 11), pelo dia em que começaram; `undefined` enquanto carrega. */
export function useHistoricoDoMes(ano: number, mes: number): HistoricoDoMes | undefined {
  return useLiveQuery(async () => {
    const inicio = new Date(ano, mes, 1).getTime()
    const fim = new Date(ano, mes + 1, 1).getTime()
    const [doMes, primeira] = await Promise.all([
      banco.sessoes.where('iniciadaEm').between(inicio, fim, true, false).toArray(),
      banco.sessoes.filter((s) => s.deletedAt === null).first(),
    ])
    const sessoes = vivos(doMes).sort((a, b) => b.iniciadaEm - a.iniciadaEm)
    const itens = await montarItens(sessoes)

    const porDia = new Map<number, Sessao[]>()
    for (const s of sessoes) {
      const dia = new Date(s.iniciadaEm).getDate()
      porDia.set(dia, [...(porDia.get(dia) ?? []), s])
    }
    const marcas = new Map<number, MarcaDia>()
    for (const [dia, lista] of porDia) {
      const marca = marcaDoDia(lista)
      if (marca) marcas.set(dia, marca)
    }
    return { itens, marcas, algumaVez: primeira !== undefined }
  }, [ano, mes])
}

export type SessaoDoExercicio = {
  sessaoId: string
  /** Quando a primeira série da sessão foi feita. */
  data: number
  /** As séries de trabalho no formato da "última vez" ("100 × 5 · 100 × 5 @ 8"); `null` se só aquecimento. */
  texto: string | null
  /** Alguma série desta sessão bateu recorde (ADR-0045)? */
  recorde: boolean
}

/** Histórico do exercício por sessão (ADR-0047), da mais recente para a mais antiga. */
export function useHistoricoDoExercicio(
  exercicioId: string | undefined,
): SessaoDoExercicio[] | undefined {
  return useLiveQuery(async () => {
    if (!exercicioId) return []
    const historico = await historicoDoExercicio(exercicioId)
    const recordes = marcarRecordes(historico)
    const porSessao = new Map<string, SerieExecutada[]>()
    for (const s of historico) porSessao.set(s.sessaoId, [...(porSessao.get(s.sessaoId) ?? []), s])
    return [...porSessao.entries()]
      .map(([sessaoId, series]) => ({
        sessaoId,
        data: Math.min(...series.map((s) => s.concluidaEm)),
        texto: resumoUltimaVez(series),
        recorde: series.some((s) => recordes.has(s.id)),
      }))
      .sort((a, b) => b.data - a.data)
  }, [exercicioId])
}
