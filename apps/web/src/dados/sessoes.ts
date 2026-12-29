// Sessões de treino (S3.1, ADR-0037): começar (copiando o dia da ficha), retomar e descartar.
import { Dexie } from 'dexie'
import {
  marcarRecordes,
  type AerobicoExecutado,
  type DiaTreino,
  type Exercicio,
  type ExercicioPrescrito,
  type ExercicioSessao,
  type ModoCarga,
  type Programa,
  type Recorde,
  type SemanaPrograma,
  type SerieExecutada,
  type SeriePrescrita,
  type Sessao,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  cronometrosDe,
  historicoAerobico,
  zerarCronometro,
  type CronometroAerobico,
} from './aerobico'
import { banco } from './banco'
import { PRESCRICAO_INICIAL, type EstruturaPrograma } from './programas'
import { historicoDoExercicio } from './recordes'
import { repositorio } from './repositorio'
import { terminoDaSessao } from './resumo'
import { datasDaSemanaAteHoje, idPulo, pulosPendentes } from './semanaTreino'
import { normalizarGrupos } from './superset'

const vivos = <T extends { deletedAt: number | null }>(lista: T[]) =>
  lista.filter((r) => r.deletedAt === null)

function emTransacao<T>(fn: () => Promise<T>): Promise<T> {
  return banco.transaction(
    'rw',
    [
      banco.sessoes,
      banco.exerciciosSessao,
      banco.seriesExecutadas,
      banco.aerobicosExecutados,
      banco.diasTreino,
      banco.semanasPrograma,
      banco.exerciciosPrescritos,
      banco.meta,
    ],
    fn,
  )
}

/** A sessão em andamento (`terminadaEm` vazio); só uma por vez (ADR-0037). */
export async function sessaoEmAndamento(): Promise<Sessao | undefined> {
  // Poucas sessões por aparelho (uma por treino): varrer é simples e o IndexedDB não indexa `null`.
  return vivos(await banco.sessoes.toArray())
    .filter((s) => s.terminadaEm === null)
    .sort((a, b) => b.iniciadaEm - a.iniciadaEm)[0]
}

/**
 * Nome do treino: o do dia da ficha (mesmo que o dia tenha sido excluído depois) ou "Treino livre". Um treino livre
 * só de aeróbico tem o nome da atividade (ADR-0068): passe em `soAerobicos`.
 */
export function tituloSessao(dia: DiaTreino | undefined, soAerobicos: string[] = []): string {
  if (dia) return dia.nome
  const nomes = [...new Set(soAerobicos)]
  return nomes.length === 0 || nomes.length > 2 ? 'Treino livre' : nomes.join(' + ')
}

async function aerobicosDaSessao(sessaoId: string): Promise<AerobicoExecutado[]> {
  return vivos(await banco.aerobicosExecutados.where('sessaoId').equals(sessaoId).toArray())
}

export type SessaoEmAndamento = { sessao: Sessao; titulo: string }

export function useSessaoEmAndamento(): SessaoEmAndamento | null | undefined {
  return useLiveQuery(async () => {
    const sessao = await sessaoEmAndamento()
    if (!sessao) return null
    const dia = sessao.diaTreinoId ? await banco.diasTreino.get(sessao.diaTreinoId) : undefined
    return { sessao, titulo: tituloSessao(dia) }
  })
}

/**
 * Começa uma sessão: do dia `diaTreinoId` (copiando os exercícios e as séries planejadas, ADR-0037) ou livre,
 * sem exercícios. Falha se já houver uma em andamento.
 */
export function comecarSessao(diaTreinoId: string | null): Promise<Sessao> {
  return emTransacao(async () => {
    if (await sessaoEmAndamento()) throw new Error('Já há um treino em andamento.')

    const dia = diaTreinoId ? await repositorio.obter('diasTreino', diaTreinoId) : undefined
    if (diaTreinoId && !dia) throw new Error('Este dia de treino não existe mais.')
    const semana = dia ? await repositorio.obter('semanasPrograma', dia.semanaId) : undefined

    const sessao = await repositorio.criar('sessoes', {
      programaId: dia?.programaId ?? null,
      diaTreinoId: dia?.id ?? null,
      iniciadaEm: Date.now(),
      terminadaEm: null,
      deload: semana?.deload ?? false,
      pulada: false,
      pesoCorporalKg: null,
      notas: '',
    })

    if (dia) {
      // Treino de um dia pulado feito mais tarde na mesma semana: foi mudado de dia, não pulado (ADR-0042).
      for (const data of datasDaSemanaAteHoje(sessao.iniciadaEm))
        await repositorio.excluir('sessoes', idPulo(dia.id, data))
      const prescritos = vivos(
        await banco.exerciciosPrescritos.where('diaTreinoId').equals(dia.id).toArray(),
      ).sort((a, b) => a.ordem - b.ordem)
      for (const [ordem, p] of prescritos.entries())
        await repositorio.criar('exerciciosSessao', {
          sessaoId: sessao.id,
          exercicioId: p.exercicioId,
          exercicioPrescritoId: p.id,
          ordem,
          grupoSuperset: p.grupoSuperset,
          series: p.series.map((s) => ({ ...s })),
          metaAerobica: p.metaAerobica,
          descansoSegundos: p.descansoSegundos,
          modoCarga: p.modoCarga,
          notas: p.notas,
        })
    }
    return sessao
  })
}

/** Exclui a sessão com os exercícios e as séries dela (exclusão lógica). */
export function descartarSessao(id: string): Promise<void> {
  return emTransacao(async () => {
    const [exercicios, series] = await Promise.all([
      banco.exerciciosSessao.where('sessaoId').equals(id).toArray(),
      banco.seriesExecutadas.where('sessaoId').equals(id).toArray(),
    ])
    for (const s of vivos(series)) await repositorio.excluir('seriesExecutadas', s.id)
    for (const a of await aerobicosDaSessao(id))
      await repositorio.excluir('aerobicosExecutados', a.id)
    for (const e of vivos(exercicios)) {
      await zerarCronometro(e.id)
      await repositorio.excluir('exerciciosSessao', e.id)
    }
    await repositorio.excluir('sessoes', id)
  })
}

/**
 * Finaliza o treino (ADR-0042): `terminadaEm` é agora, ou a última série ou aeróbico se foi há mais de uma hora
 * (sessão esquecida). Sem nada feito, não finaliza: o caminho é descartar. As séries pendentes não são
 * registradas, e o plano da sessão fica guardado.
 */
export function finalizarSessao(id: string): Promise<Sessao> {
  return emTransacao(async () => {
    const sessao = await repositorio.obter('sessoes', id)
    if (!sessao) throw new Error('Este treino não existe mais.')
    if (sessao.terminadaEm !== null) return sessao
    const feitas = [
      ...vivos(await banco.seriesExecutadas.where('sessaoId').equals(id).toArray()),
      ...(await aerobicosDaSessao(id)),
    ]
    if (feitas.length === 0) throw new Error('Nada foi feito: não há o que salvar.')
    for (const e of await exerciciosDaSessao(id)) await zerarCronometro(e.id)
    const { terminadaEm } = terminoDaSessao(feitas, Date.now())
    return repositorio.editar('sessoes', id, { terminadaEm })
  })
}

/** Sessões do programa (finalizadas, em andamento e pulos), sem as excluídas; `undefined` enquanto carrega. */
export function useSessoesDoPrograma(programaId: string | undefined): Sessao[] | undefined {
  return useLiveQuery(
    async () =>
      programaId ? vivos(await banco.sessoes.where('programaId').equals(programaId).toArray()) : [],
    [programaId],
  )
}

/**
 * Grava como pulados os dias planejados que passaram sem treino (ADR-0042), com id fixo: rodar de novo não
 * duplica. Devolve quantos gravou.
 */
export function registrarPulos(
  { programa, semanas, diasPorSemana }: EstruturaPrograma,
  agora: number = Date.now(),
): Promise<number> {
  return emTransacao(async () => {
    const sessoes = vivos(await banco.sessoes.where('programaId').equals(programa.id).toArray())
    const pulos = pulosPendentes({
      inicioEm: programa.inicioEm,
      repetirDesde: programa.repetirDesde,
      ativadoEm: programa.ativadoEm,
      semanas,
      diasPorSemana,
      sessoes,
      agora,
    })
    let gravados = 0
    for (const p of pulos) {
      if (await repositorio.obter('sessoes', p.id)) continue
      await repositorio.criar('sessoes', {
        id: p.id,
        programaId: programa.id,
        diaTreinoId: p.dia.id,
        iniciadaEm: p.data.getTime(),
        terminadaEm: p.data.getTime(),
        deload: p.deload,
        pulada: true,
        pesoCorporalKg: null,
        notas: '',
      })
      gravados++
    }
    return gravados
  })
}

/** Tudo o que a tela da sessão mostra. */
export type DadosSessao = {
  sessao: Sessao
  titulo: string
  programa: Programa | undefined
  semana: SemanaPrograma | undefined
  exercicios: {
    exercicioSessao: ExercicioSessao
    exercicio: Exercicio | undefined
    /** Séries feitas deste exercício nesta sessão. */
    feitas: SerieExecutada[]
    /** O aeróbico feito neste exercício (ADR-0068); `null` se não há. */
    aerobico: AerobicoExecutado | null
  }[]
  /** Cronômetro de cada aeróbico, por id do exercício da sessão. */
  cronometros: Map<string, CronometroAerobico>
  /** Por exercício (`exercicioId`): o aeróbico feito na vez anterior, em outra sessão. */
  ultimoAerobico: Map<string, AerobicoExecutado>
  /** Por exercício (`exercicioId`): as séries da sessão anterior em que ele foi feito (ADR-0038). */
  ultimaVez: Map<string, SerieExecutada[]>
  /** Por exercício (`exercicioId`): todas as séries dele, de todas as sessões, por hora de conclusão (ADR-0045). */
  historico: Map<string, SerieExecutada[]>
  /** Recordes de cada série (por id) no momento em que ela foi feita; só as que bateram algum (ADR-0045). */
  recordes: Map<string, Recorde[]>
  /** Exercício da ficha de origem de cada exercício da sessão (por id), para a regra de progressão (ADR-0046). */
  prescritos: Map<string, ExercicioPrescrito>
  /** Sessões de deload do histórico (por id): a progressão dupla não parte delas (ADR-0046). */
  deloads: Set<string>
}

/** Séries do exercício na sessão mais recente (fora `sessaoId`) em que ele foi feito. */
async function ultimaVezDe(exercicioId: string, sessaoId: string): Promise<SerieExecutada[]> {
  // Índice [exercicioId+concluidaEm], da mais recente para trás, até achar outra sessão.
  const recentes = await banco.seriesExecutadas
    .where('[exercicioId+concluidaEm]')
    .between([exercicioId, Dexie.minKey], [exercicioId, Dexie.maxKey])
    .reverse()
    .filter((s) => s.deletedAt === null && s.sessaoId !== sessaoId)
    .first()
  if (!recentes) return []
  const daSessao = await banco.seriesExecutadas
    .where('sessaoId')
    .equals(recentes.sessaoId)
    .toArray()
  return vivos(daSessao)
    .filter((s) => s.exercicioId === exercicioId)
    .sort((a, b) => a.ordem - b.ordem)
}

/** `null` se a sessão não existe (ou foi descartada), `undefined` enquanto carrega. */
export function useSessao(id: string | undefined): DadosSessao | null | undefined {
  return useLiveQuery(async () => {
    if (!id) return null
    const sessao = await repositorio.obter('sessoes', id)
    if (!sessao) return null
    // `get` direto (e não `obter`): a sessão mostra o dia e o programa mesmo se foram excluídos depois.
    const [dia, programa, lista, series] = await Promise.all([
      sessao.diaTreinoId ? banco.diasTreino.get(sessao.diaTreinoId) : undefined,
      sessao.programaId ? banco.programas.get(sessao.programaId) : undefined,
      banco.exerciciosSessao.where('sessaoId').equals(id).toArray(),
      banco.seriesExecutadas.where('sessaoId').equals(id).toArray(),
    ])
    const semana = dia ? await banco.semanasPrograma.get(dia.semanaId) : undefined
    const exerciciosSessao = vivos(lista).sort((a, b) => a.ordem - b.ordem)
    const feitas = vivos(series)
    const cadastro = await banco.exercicios.bulkGet(exerciciosSessao.map((e) => e.exercicioId))
    const ids = [...new Set(exerciciosSessao.map((e) => e.exercicioId))]
    const aerobicos = await aerobicosDaSessao(id)
    const idsAerobicos = cadastro.flatMap((x) => (x?.aerobico ? [x.id] : []))
    const [anteriores, historicos, cronometros, historicosAerobicos] = await Promise.all([
      Promise.all(ids.map((exercicioId) => ultimaVezDe(exercicioId, id))),
      Promise.all(ids.map(historicoDoExercicio)),
      cronometrosDe(exerciciosSessao.filter((_, i) => cadastro[i]?.aerobico).map((e) => e.id)),
      Promise.all(idsAerobicos.map(historicoAerobico)),
    ])
    // `bulkGet` direto: a regra vale mesmo se o exercício saiu da ficha depois de o treino começar.
    const idsPrescritos = [
      ...new Set(exerciciosSessao.flatMap((e) => e.exercicioPrescritoId ?? [])),
    ]
    const idsSessoes = [...new Set(historicos.flat().map((s) => s.sessaoId))]
    const [prescritos, sessoesHistorico] = await Promise.all([
      banco.exerciciosPrescritos.bulkGet(idsPrescritos),
      banco.sessoes.bulkGet(idsSessoes),
    ])
    const recordes = new Map<string, Recorde[]>()
    for (const h of historicos)
      for (const [serieId, r] of marcarRecordes(h))
        if (feitas.some((f) => f.id === serieId)) recordes.set(serieId, r)
    return {
      sessao,
      titulo: tituloSessao(
        dia,
        feitas.length === 0 && sessao.terminadaEm !== null
          ? aerobicos.flatMap((a) => cadastro.find((x) => x?.id === a.exercicioId)?.nome ?? [])
          : [],
      ),
      programa,
      semana,
      exercicios: exerciciosSessao.map((exercicioSessao, i) => ({
        exercicioSessao,
        exercicio: cadastro[i],
        feitas: feitas.filter((f) => f.exercicioSessaoId === exercicioSessao.id),
        aerobico: aerobicos.find((a) => a.exercicioSessaoId === exercicioSessao.id) ?? null,
      })),
      cronometros,
      ultimoAerobico: new Map(
        idsAerobicos.flatMap((exercicioId, i) => {
          const anterior = historicosAerobicos[i]?.find((a) => a.sessaoId !== id)
          return anterior ? [[exercicioId, anterior] as const] : []
        }),
      ),
      ultimaVez: new Map(ids.map((exercicioId, i) => [exercicioId, anteriores[i] ?? []])),
      historico: new Map(ids.map((exercicioId, i) => [exercicioId, historicos[i] ?? []])),
      recordes,
      prescritos: new Map(prescritos.flatMap((p) => (p ? [[p.id, p] as const] : []))),
      deloads: new Set(sessoesHistorico.flatMap((s) => (s?.deload ? [s.id] : []))),
    }
  }, [id])
}

// ——— Séries (ADR-0038) ———

/** Valores de uma série que o usuário informa na tela (ADR-0038 e ADR-0039). */
export type ValoresSerie = {
  cargaKg: number
  reps: number
  modoCarga: ModoCarga
  /** RPE realizado; `null` = não informado. */
  rpe: number | null
  notas: string
}

/**
 * Conclui a série `ordem` do exercício da sessão com os valores da tela. Guarda o tipo e o RPE alvo do plano.
 * Se a série já tinha sido feita, corrige os valores.
 */
export function concluirSerie(
  exercicioSessaoId: string,
  ordem: number,
  valores: ValoresSerie,
): Promise<SerieExecutada> {
  return emTransacao(async () => {
    const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
    if (!e) throw new Error('Este exercício não está mais no treino.')
    const plano = e.series[ordem]
    if (!plano) throw new Error('Esta série não está mais no treino.')
    const jaFeita = vivos(
      await banco.seriesExecutadas.where('exercicioSessaoId').equals(exercicioSessaoId).toArray(),
    ).find((s) => s.ordem === ordem)
    if (jaFeita) return repositorio.editar('seriesExecutadas', jaFeita.id, valores)
    return repositorio.criar('seriesExecutadas', {
      sessaoId: e.sessaoId,
      exercicioSessaoId,
      exercicioId: e.exercicioId,
      exercicioPrescritoId: e.exercicioPrescritoId,
      ordemExercicio: e.ordem,
      ordem,
      tipo: plano.tipo,
      cargaKg: valores.cargaKg,
      modoCarga: valores.modoCarga,
      reps: valores.reps,
      rpe: valores.rpe,
      rpeAlvo: plano.rpeAlvo,
      notas: valores.notas,
      concluidaEm: Date.now(),
    })
  })
}

/** Corrige uma série de um treino já finalizado (ADR-0047): carga, reps, RPE e nota. */
export async function corrigirSerie(
  id: string,
  valores: Pick<ValoresSerie, 'cargaKg' | 'reps' | 'rpe' | 'notas'>,
): Promise<void> {
  await repositorio.editar('seriesExecutadas', id, { ...valores, notas: valores.notas.trim() })
}

/** Desfaz uma série feita: ela volta a pendente. */
export async function desfazerSerie(id: string): Promise<void> {
  await repositorio.excluir('seriesExecutadas', id)
}

// ——— Mudanças no plano da sessão (só aqui; a ficha muda se o usuário confirmar ao finalizar, ADR-0065) ———

async function feitasDo(exercicioSessaoId: string): Promise<SerieExecutada[]> {
  return vivos(
    await banco.seriesExecutadas.where('exercicioSessaoId').equals(exercicioSessaoId).toArray(),
  )
}

/** Modo de carga das próximas séries do exercício (ADR-0024); as feitas guardam o próprio. */
export async function mudarModoCarga(exercicioSessaoId: string, modoCarga: ModoCarga) {
  await repositorio.editar('exerciciosSessao', exercicioSessaoId, { modoCarga })
}

const SERIE_PADRAO: SeriePrescrita = {
  tipo: 'trabalho',
  repsMin: PRESCRICAO_INICIAL.repsMin,
  repsMax: PRESCRICAO_INICIAL.repsMax,
  cargaKg: null,
  rpeAlvo: null,
  percentual1RM: null,
}

/**
 * Troca o tipo da série `ordem` no plano do treino (ADR-0039) e, se ela já foi feita, também na série gravada.
 */
export function mudarTipoSerie(
  exercicioSessaoId: string,
  ordem: number,
  tipo: SeriePrescrita['tipo'],
): Promise<void> {
  return emTransacao(async () => {
    const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
    const plano = e?.series[ordem]
    if (!e || !plano) return
    const series = e.series.map((x, i) => (i === ordem ? { ...x, tipo } : x))
    await repositorio.editar('exerciciosSessao', e.id, { series })
    const feita = (await feitasDo(e.id)).find((x) => x.ordem === ordem)
    if (feita) await repositorio.editar('seriesExecutadas', feita.id, { tipo })
  })
}

/** Quantas séries de aquecimento há no começo do plano do exercício. */
export function aquecimentosNoComeco(series: SeriePrescrita[]): number {
  const i = series.findIndex((x) => x.tipo !== 'aquecimento')
  return i === -1 ? series.length : i
}

/**
 * Põe o aquecimento gerado no começo do exercício (ADR-0041), no lugar do aquecimento que já estava lá. Só antes
 * da primeira série feita: depois, inserir séries mudaria a posição das registradas (`SerieExecutada.ordem`).
 */
export function aplicarAquecimento(
  exercicioSessaoId: string,
  aquecimento: SeriePrescrita[],
): Promise<void> {
  return emTransacao(async () => {
    const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
    if (!e) return
    if ((await feitasDo(e.id)).length > 0)
      throw new Error('O aquecimento só pode ser gerado antes da primeira série.')
    const series = [...aquecimento, ...e.series.slice(aquecimentosNoComeco(e.series))]
    if (series.length > 30) throw new Error('Um exercício pode ter até 30 séries.')
    await repositorio.editar('exerciciosSessao', e.id, { series })
  })
}

/** Nota de uma série já feita (ADR-0039). */
export async function mudarNotaSerie(id: string, notas: string): Promise<void> {
  await repositorio.editar('seriesExecutadas', id, { notas: notas.trim() })
}

/** Nota do exercício neste treino (ADR-0039); a da ficha não muda. */
export async function mudarNotaExercicio(exercicioSessaoId: string, notas: string): Promise<void> {
  await repositorio.editar('exerciciosSessao', exercicioSessaoId, { notas: notas.trim() })
}

/** Nota do treino (ADR-0039). */
export async function mudarNotaSessao(sessaoId: string, notas: string): Promise<void> {
  await repositorio.editar('sessoes', sessaoId, { notas: notas.trim() })
}

/** Uma série a mais no fim, igual à última planejada. */
export function adicionarSerie(exercicioSessaoId: string): Promise<void> {
  return emTransacao(async () => {
    const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
    if (!e) return
    if (e.series.length >= 30) throw new Error('Um exercício pode ter até 30 séries.')
    const ultima = e.series.at(-1) ?? SERIE_PADRAO
    await repositorio.editar('exerciciosSessao', e.id, { series: [...e.series, { ...ultima }] })
  })
}

/** Remove a última série planejada, se ela ainda não foi feita. */
export function removerSerie(exercicioSessaoId: string): Promise<void> {
  return emTransacao(async () => {
    const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
    if (!e || e.series.length === 0) return
    const ultima = e.series.length - 1
    if ((await feitasDo(e.id)).some((s) => s.ordem === ultima))
      throw new Error('Desfaça a última série antes de removê-la.')
    await repositorio.editar('exerciciosSessao', e.id, { series: e.series.slice(0, ultima) })
  })
}

/**
 * Troca o exercício por outro (uma variação, ADR-0027). As séries já feitas continuam registradas com o
 * exercício de antes. Sem séries feitas, o modo de carga vira o padrão do novo exercício.
 */
export function trocarExercicio(exercicioSessaoId: string, novo: Exercicio): Promise<void> {
  return emTransacao(async () => {
    const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
    if (!e) return
    if ((await aerobicosDaSessao(e.sessaoId)).some((a) => a.exercicioSessaoId === e.id))
      throw new Error('Desfaça o registro antes de trocar.')
    const semFeitas = (await feitasDo(e.id)).length === 0
    await repositorio.editar('exerciciosSessao', e.id, {
      exercicioId: novo.id,
      ...(semFeitas ? { modoCarga: novo.modoCargaPadrao } : {}),
    })
  })
}

/**
 * Grava a nova ordem dos exercícios do treino. Como na ficha (ADR-0029), um exercício que ficou sozinho sai do
 * superset e as letras são refeitas.
 */
async function reordenar(lista: ExercicioSessao[]) {
  const grupos = normalizarGrupos(lista)
  for (const [ordem, e] of lista.entries()) {
    const grupoSuperset = grupos[ordem] ?? null
    if (e.ordem !== ordem || e.grupoSuperset !== grupoSuperset)
      await repositorio.editar('exerciciosSessao', e.id, { ordem, grupoSuperset })
    if (e.ordem === ordem) continue
    for (const s of await feitasDo(e.id))
      await repositorio.editar('seriesExecutadas', s.id, { ordemExercicio: ordem })
  }
}

async function exerciciosDaSessao(sessaoId: string): Promise<ExercicioSessao[]> {
  return vivos(await banco.exerciciosSessao.where('sessaoId').equals(sessaoId).toArray()).sort(
    (a, b) => a.ordem - b.ordem,
  )
}

/** Sobe (`-1`) ou desce (`+1`) o exercício uma posição. */
export function moverExercicio(exercicioSessaoId: string, delta: -1 | 1): Promise<void> {
  return emTransacao(async () => {
    const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
    if (!e) return
    const lista = await exerciciosDaSessao(e.sessaoId)
    const de = lista.findIndex((x) => x.id === e.id)
    const para = de + delta
    if (de < 0 || para < 0 || para >= lista.length) return
    const [movido] = lista.splice(de, 1)
    if (movido) lista.splice(para, 0, movido)
    await reordenar(lista)
  })
}

/** Tira o exercício do treino, com as séries feitas dele. */
export function removerExercicioSessao(exercicioSessaoId: string): Promise<void> {
  return emTransacao(async () => {
    const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
    if (!e) return
    for (const s of await feitasDo(e.id)) await repositorio.excluir('seriesExecutadas', s.id)
    for (const a of await aerobicosDaSessao(e.sessaoId))
      if (a.exercicioSessaoId === e.id) await repositorio.excluir('aerobicosExecutados', a.id)
    await zerarCronometro(e.id)
    await repositorio.excluir('exerciciosSessao', e.id)
    await reordenar(await exerciciosDaSessao(e.sessaoId))
  })
}

/** Exercícios novos no fim do treino, com a prescrição padrão da ficha (ADR-0030); aeróbico não tem séries. */
export function adicionarExerciciosSessao(
  sessaoId: string,
  exercicios: Exercicio[],
): Promise<void> {
  return emTransacao(async () => {
    const atuais = await exerciciosDaSessao(sessaoId)
    let ordem = atuais.length
    for (const exercicio of exercicios)
      await repositorio.criar('exerciciosSessao', {
        sessaoId,
        exercicioId: exercicio.id,
        exercicioPrescritoId: null,
        ordem: ordem++,
        grupoSuperset: null,
        series: exercicio.aerobico
          ? []
          : Array.from({ length: PRESCRICAO_INICIAL.series }, () => ({ ...SERIE_PADRAO })),
        metaAerobica: null,
        descansoSegundos: exercicio.aerobico ? 0 : PRESCRICAO_INICIAL.descansoSegundos,
        modoCarga: exercicio.modoCargaPadrao,
        notas: '',
      })
  })
}
