// Leva para a ficha as mudanças feitas durante o treino (ADR-0065).
import {
  mudancasDaFicha,
  planejarDia,
  type DiaTreino,
  type ExercicioPrescrito,
  type ExercicioSessao,
  type MudancaFicha,
  type SemanaPrograma,
  type SeriePrescrita,
  type Sessao,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from './banco'
import {
  diaCorrespondente,
  exerciciosEmOrdem,
  gravarOrdem,
  semanasDe,
  seriesIniciais,
} from './programas'
import { repositorio } from './repositorio'
import { normalizarGrupos } from './superset'

const vivos = <T extends { deletedAt: number | null }>(lista: T[]) =>
  lista.filter((r) => r.deletedAt === null)

type Comparacao = {
  sessao: Sessao
  dia: DiaTreino
  semana: SemanaPrograma
  semanas: SemanaPrograma[]
  origem: ExercicioPrescrito[]
  exerciciosSessao: ExercicioSessao[]
  mudancas: MudancaFicha[]
}

/** `null` se o treino não é de um dia que ainda existe na ficha. */
async function comparar(sessaoId: string): Promise<Comparacao | null> {
  const sessao = await repositorio.obter('sessoes', sessaoId)
  if (!sessao?.diaTreinoId || sessao.terminadaEm === null || sessao.pulada) return null
  const dia = await repositorio.obter('diasTreino', sessao.diaTreinoId)
  if (!dia) return null
  const [programa, semana, semanas, origem, daSessao, feitas] = await Promise.all([
    repositorio.obter('programas', dia.programaId),
    repositorio.obter('semanasPrograma', dia.semanaId),
    semanasDe(dia.programaId),
    exerciciosEmOrdem(dia.id),
    banco.exerciciosSessao.where('sessaoId').equals(sessaoId).toArray(),
    banco.seriesExecutadas.where('sessaoId').equals(sessaoId).toArray(),
  ])
  if (!programa || !semana) return null
  const exerciciosSessao = vivos(daSessao).sort((a, b) => a.ordem - b.ordem)
  const mudancas = mudancasDaFicha({
    dia: origem,
    sessao: exerciciosSessao,
    feitas: vivos(feitas),
    iniciadaEm: sessao.iniciadaEm,
  })
  return { sessao, dia, semana, semanas, origem, exerciciosSessao, mudancas }
}

/** Identifica uma mudança na lista da tela. */
export const chaveMudanca = (m: MudancaFicha): string =>
  m.tipo === 'sai' ? `sai:${m.prescritoId}` : `${m.tipo}:${m.exercicioSessaoId}`

export type MudancasDoTreino = {
  nomeDia: string
  /** 0 = semana 1. */
  ordemSemana: number
  totalSemanas: number
  mudancas: MudancaFicha[]
  /** Nome de cada exercício citado, por id. */
  nomes: Map<string, string>
}

/** O que o treino tem de diferente da ficha; `null` se nada, `undefined` enquanto carrega. */
export function useMudancasDoTreino(
  sessaoId: string | undefined,
): MudancasDoTreino | null | undefined {
  return useLiveQuery(async () => {
    const c = sessaoId ? await comparar(sessaoId) : null
    if (!c || c.mudancas.length === 0) return null
    const ids = [
      ...new Set(c.mudancas.flatMap((m) => (m.tipo === 'troca' ? [m.de, m.para] : m.exercicioId))),
    ]
    const cadastro = await banco.exercicios.bulkGet(ids)
    return {
      nomeDia: c.dia.nome,
      ordemSemana: c.semana.ordem,
      totalSemanas: c.semanas.length,
      mudancas: c.mudancas,
      nomes: new Map(ids.map((id, i) => [id, cadastro[i]?.nome ?? 'Exercício removido'])),
    }
  }, [sessaoId])
}

/** Carga fixa é do exercício em que foi digitada: não passa para outro. */
const semCarga = (series: SeriePrescrita[]) => series.map((s) => ({ ...s, cargaKg: null }))

/**
 * Séries de um exercício que entra na ficha: as planejadas no treino, sem o aquecimento gerado (ADR-0041), que
 * depende da carga do dia.
 */
function seriesParaFicha(e: ExercicioSessao): SeriePrescrita[] {
  const series = e.series.filter((s) => s.tipo !== 'aquecimento' || s.cargaKg === null)
  return series.length > 0 ? series.map((s) => ({ ...s })) : seriesIniciais()
}

/**
 * Aplica à ficha as mudanças escolhidas (por `chaveMudanca`): no dia do treino e, com `todasSemanas`, no dia
 * correspondente das outras semanas do programa.
 */
export function atualizarFicha(
  sessaoId: string,
  escolhidas: Set<string>,
  todasSemanas: boolean,
): Promise<void> {
  return banco.transaction(
    'rw',
    [
      banco.programas,
      banco.semanasPrograma,
      banco.diasTreino,
      banco.exerciciosPrescritos,
      banco.sessoes,
      banco.exerciciosSessao,
      banco.seriesExecutadas,
      banco.meta,
    ],
    async () => {
      const c = await comparar(sessaoId)
      if (!c) throw new Error('Este dia não está mais na ficha.')
      const mudancas = c.mudancas.filter((m) => escolhidas.has(chaveMudanca(m)))
      const dias = [c.dia]
      if (todasSemanas)
        for (const s of c.semanas) {
          const outro = s.id === c.semana.id ? undefined : await diaCorrespondente(c.dia, s.id)
          if (outro) dias.push(outro)
        }
      for (const dia of dias) await aplicarNoDia(dia.id, c, mudancas)
    },
  )
}

async function aplicarNoDia(diaId: string, c: Comparacao, mudancas: MudancaFicha[]) {
  const destino = await exerciciosEmOrdem(diaId)
  const daSessao = new Map(c.exerciciosSessao.map((e) => [e.id, e]))
  const plano = planejarDia({
    origem: c.origem,
    destino,
    sessao: c.exerciciosSessao,
    mudancas,
  })
  const atuais = new Map(destino.map((p) => [p.id, p]))

  for (const t of plano.trocas) {
    const p = atuais.get(t.prescritoId)
    const e = daSessao.get(t.exercicioSessaoId)
    if (!p || !e) continue
    await repositorio.editar('exerciciosPrescritos', p.id, {
      exercicioId: e.exercicioId,
      modoCarga: e.modoCarga,
      incrementoKg: null,
      series: semCarga(p.series),
    })
  }
  for (const id of plano.saem) await repositorio.excluir('exerciciosPrescritos', id)

  const lista: ExercicioPrescrito[] = []
  for (const [ordem, item] of plano.ordem.entries()) {
    if ('prescritoId' in item) {
      const p = atuais.get(item.prescritoId)
      if (p) lista.push(p)
      continue
    }
    const e = daSessao.get(item.exercicioSessaoId)
    if (!e) continue
    lista.push(
      await repositorio.criar('exerciciosPrescritos', {
        diaTreinoId: diaId,
        exercicioId: e.exercicioId,
        ordem,
        grupoSuperset: null,
        descansoSegundos: e.descansoSegundos,
        modoCarga: e.modoCarga,
        regraProgressao: 'dupla',
        incrementoKg: null,
        series: seriesParaFicha(e),
        notas: '',
      }),
    )
  }
  await gravarOrdem(lista, normalizarGrupos(lista))
}
