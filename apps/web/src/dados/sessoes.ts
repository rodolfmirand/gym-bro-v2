// Sessões de treino (S3.1, ADR-0037): começar (copiando o dia da ficha), retomar e descartar.
import type {
  DiaTreino,
  Exercicio,
  ExercicioSessao,
  Programa,
  SemanaPrograma,
  Sessao,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from './banco'
import { repositorio } from './repositorio'

const vivos = <T extends { deletedAt: number | null }>(lista: T[]) =>
  lista.filter((r) => r.deletedAt === null)

function emTransacao<T>(fn: () => Promise<T>): Promise<T> {
  return banco.transaction(
    'rw',
    [
      banco.sessoes,
      banco.exerciciosSessao,
      banco.seriesExecutadas,
      banco.diasTreino,
      banco.semanasPrograma,
      banco.exerciciosPrescritos,
      banco.filaSync,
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

/** Nome do treino: o do dia da ficha (mesmo que o dia tenha sido excluído depois) ou "Treino livre". */
export function tituloSessao(dia: DiaTreino | undefined): string {
  return dia?.nome ?? 'Treino livre'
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
      pesoCorporalKg: null,
      notas: '',
    })

    if (dia) {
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
          descansoSegundos: p.descansoSegundos,
          modoCarga: p.modoCarga,
          notas: p.notas,
        })
    }
    return sessao
  })
}

/** Exclui a sessão com os exercícios e as séries dela (soft delete, para o sync levar a exclusão). */
export function descartarSessao(id: string): Promise<void> {
  return emTransacao(async () => {
    const [exercicios, series] = await Promise.all([
      banco.exerciciosSessao.where('sessaoId').equals(id).toArray(),
      banco.seriesExecutadas.where('sessaoId').equals(id).toArray(),
    ])
    for (const s of vivos(series)) await repositorio.excluir('seriesExecutadas', s.id)
    for (const e of vivos(exercicios)) await repositorio.excluir('exerciciosSessao', e.id)
    await repositorio.excluir('sessoes', id)
  })
}

/** Tudo o que a tela da sessão mostra. */
export type DadosSessao = {
  sessao: Sessao
  titulo: string
  programa: Programa | undefined
  semana: SemanaPrograma | undefined
  exercicios: { exercicioSessao: ExercicioSessao; exercicio: Exercicio | undefined }[]
}

/** `null` se a sessão não existe (ou foi descartada), `undefined` enquanto carrega. */
export function useSessao(id: string | undefined): DadosSessao | null | undefined {
  return useLiveQuery(async () => {
    if (!id) return null
    const sessao = await repositorio.obter('sessoes', id)
    if (!sessao) return null
    // `get` direto (e não `obter`): a sessão mostra o dia e o programa mesmo se foram excluídos depois.
    const [dia, programa, lista] = await Promise.all([
      sessao.diaTreinoId ? banco.diasTreino.get(sessao.diaTreinoId) : undefined,
      sessao.programaId ? banco.programas.get(sessao.programaId) : undefined,
      banco.exerciciosSessao.where('sessaoId').equals(id).toArray(),
    ])
    const semana = dia ? await banco.semanasPrograma.get(dia.semanaId) : undefined
    const exerciciosSessao = vivos(lista).sort((a, b) => a.ordem - b.ordem)
    const cadastro = await banco.exercicios.bulkGet(exerciciosSessao.map((e) => e.exercicioId))
    return {
      sessao,
      titulo: tituloSessao(dia),
      programa,
      semana,
      exercicios: exerciciosSessao.map((exercicioSessao, i) => ({
        exercicioSessao,
        exercicio: cadastro[i],
      })),
    }
  }, [id])
}
