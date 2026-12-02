// Programas de treino (S2.1, ADR-0028): programa → semanas → dias → exercícios prescritos.
import {
  DiaSemana,
  type DiaTreino,
  type ExercicioPrescrito,
  type Programa,
  type SemanaPrograma,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from './banco'
import { repositorio } from './repositorio'

/** Limite de semanas de um programa (`ordem` vai de 0 a 51). */
export const MAX_SEMANAS = 52

const ordemDiaSemana = DiaSemana.options

/** Escrita em várias tabelas de uma vez; inclui a fila de sync e o meta, que o repositório também usa. */
function emTransacao<T>(fn: () => Promise<T>): Promise<T> {
  return banco.transaction(
    'rw',
    [
      banco.programas,
      banco.semanasPrograma,
      banco.diasTreino,
      banco.exerciciosPrescritos,
      banco.filaSync,
      banco.meta,
    ],
    fn,
  )
}

const vivos = <T extends { deletedAt: number | null }>(lista: T[]) =>
  lista.filter((r) => r.deletedAt === null)

/** Dias na ordem da semana (segunda a domingo); os sem dia fixo vêm depois, na ordem em que foram criados. */
export function ordenarDias<T extends Pick<DiaTreino, 'diaSemana' | 'ordem'>>(dias: T[]): T[] {
  const posicao = (d: T) =>
    d.diaSemana ? ordemDiaSemana.indexOf(d.diaSemana) : ordemDiaSemana.length
  return [...dias].sort((a, b) => posicao(a) - posicao(b) || a.ordem - b.ordem)
}

/** Resumo de um programa para a lista da aba Fichas. */
export type ResumoPrograma = {
  programa: Programa
  semanas: number
  /** Treinos da primeira semana (o normal é todas terem os mesmos). */
  diasPorSemana: number
  semanasDeload: number
}

export function useProgramas(): ResumoPrograma[] | undefined {
  return useLiveQuery(async () => {
    const [programas, semanas, dias] = await Promise.all([
      banco.programas.toArray(),
      banco.semanasPrograma.toArray(),
      banco.diasTreino.toArray(),
    ])
    const semanasVivas = vivos(semanas)
    const diasVivos = vivos(dias)
    return vivos(programas)
      .sort((a, b) => Number(b.ativo) - Number(a.ativo) || b.createdAt - a.createdAt)
      .map((programa) => {
        const doPrograma = semanasVivas
          .filter((s) => s.programaId === programa.id)
          .sort((a, b) => a.ordem - b.ordem)
        const primeira = doPrograma[0]
        return {
          programa,
          semanas: doPrograma.length,
          diasPorSemana: primeira ? diasVivos.filter((d) => d.semanaId === primeira.id).length : 0,
          semanasDeload: doPrograma.filter((s) => s.deload).length,
        }
      })
  })
}

/** Estrutura completa de um programa; `null` se não existe (ou foi excluído), `undefined` enquanto carrega. */
export type EstruturaPrograma = {
  programa: Programa
  semanas: SemanaPrograma[]
  /** Dias de cada semana, já ordenados. */
  diasPorSemana: Map<string, DiaTreino[]>
  /** Quantos exercícios cada dia tem. */
  exerciciosPorDia: Map<string, number>
}

export function useEstruturaPrograma(id: string | undefined): EstruturaPrograma | null | undefined {
  return useLiveQuery(async () => {
    if (!id) return null
    const programa = await repositorio.obter('programas', id)
    if (!programa) return null
    const [semanas, dias] = await Promise.all([
      banco.semanasPrograma.where('programaId').equals(id).toArray(),
      banco.diasTreino.where('programaId').equals(id).toArray(),
    ])
    const diasVivos = vivos(dias)
    const exercicios = vivos(
      await banco.exerciciosPrescritos
        .where('diaTreinoId')
        .anyOf(diasVivos.map((d) => d.id))
        .toArray(),
    )
    const diasPorSemana = new Map<string, DiaTreino[]>()
    const semanasVivas = vivos(semanas).sort((a, b) => a.ordem - b.ordem)
    for (const s of semanasVivas)
      diasPorSemana.set(s.id, ordenarDias(diasVivos.filter((d) => d.semanaId === s.id)))
    const exerciciosPorDia = new Map<string, number>()
    for (const e of exercicios)
      exerciciosPorDia.set(e.diaTreinoId, (exerciciosPorDia.get(e.diaTreinoId) ?? 0) + 1)
    return { programa, semanas: semanasVivas, diasPorSemana, exerciciosPorDia }
  }, [id])
}

/** Cria o programa já com a semana 1, vazia. */
export function criarPrograma(dados: { nome: string; descricao: string }): Promise<Programa> {
  return emTransacao(async () => {
    const programa = await repositorio.criar('programas', {
      nome: dados.nome.trim(),
      descricao: dados.descricao.trim(),
      ativo: false,
      inicioEm: null,
      modeloOrigem: null,
    })
    await repositorio.criar('semanasPrograma', { programaId: programa.id, ordem: 0, deload: false })
    return programa
  })
}

export async function editarPrograma(
  id: string,
  dados: { nome: string; descricao: string },
): Promise<void> {
  await repositorio.editar('programas', id, {
    nome: dados.nome.trim(),
    descricao: dados.descricao.trim(),
  })
}

async function semanasDe(programaId: string): Promise<SemanaPrograma[]> {
  const semanas = await banco.semanasPrograma.where('programaId').equals(programaId).toArray()
  return vivos(semanas).sort((a, b) => a.ordem - b.ordem)
}

async function diasDa(semanaId: string): Promise<DiaTreino[]> {
  return vivos(await banco.diasTreino.where('semanaId').equals(semanaId).toArray())
}

async function exerciciosDo(diaId: string): Promise<ExercicioPrescrito[]> {
  return vivos(await banco.exerciciosPrescritos.where('diaTreinoId').equals(diaId).toArray())
}

/**
 * Nova semana no fim do programa, copiando os dias e exercícios da última (ADR-0028): o normal é repetir a
 * mesma divisão e só ajustar cargas ou séries. Devolve a semana criada.
 */
export function adicionarSemana(programaId: string): Promise<SemanaPrograma> {
  return emTransacao(async () => {
    const semanas = await semanasDe(programaId)
    if (semanas.length >= MAX_SEMANAS)
      throw new Error(`Um programa pode ter até ${MAX_SEMANAS} semanas.`)
    const ultima = semanas.at(-1)
    const nova = await repositorio.criar('semanasPrograma', {
      programaId,
      ordem: semanas.length,
      deload: false,
    })
    if (ultima) await copiarDias(ultima.id, nova)
    return nova
  })
}

async function copiarDias(origemId: string, destino: SemanaPrograma) {
  for (const dia of await diasDa(origemId)) {
    const novoDia = await repositorio.criar('diasTreino', {
      programaId: destino.programaId,
      semanaId: destino.id,
      nome: dia.nome,
      diaSemana: dia.diaSemana,
      ordem: dia.ordem,
    })
    for (const ex of await exerciciosDo(dia.id)) {
      const { id: _id, createdAt: _c, updatedAt: _u, deletedAt: _d, deviceId: _a, ...resto } = ex
      await repositorio.criar('exerciciosPrescritos', { ...resto, diaTreinoId: novoDia.id })
    }
  }
}

export async function marcarDeload(semanaId: string, deload: boolean): Promise<void> {
  await repositorio.editar('semanasPrograma', semanaId, { deload })
}

/** Exclui a semana com seus dias e exercícios e renumera as seguintes. A última semana não pode sair. */
export function removerSemana(semanaId: string): Promise<void> {
  return emTransacao(async () => {
    const semana = await repositorio.obter('semanasPrograma', semanaId)
    if (!semana) return
    const semanas = await semanasDe(semana.programaId)
    if (semanas.length <= 1) throw new Error('O programa precisa de pelo menos uma semana.')
    await excluirDiasDa(semanaId)
    await repositorio.excluir('semanasPrograma', semanaId)
    let ordem = 0
    for (const s of semanas) {
      if (s.id === semanaId) continue
      if (s.ordem !== ordem) await repositorio.editar('semanasPrograma', s.id, { ordem })
      ordem++
    }
  })
}

async function excluirDiasDa(semanaId: string) {
  for (const dia of await diasDa(semanaId)) {
    for (const ex of await exerciciosDo(dia.id))
      await repositorio.excluir('exerciciosPrescritos', ex.id)
    await repositorio.excluir('diasTreino', dia.id)
  }
}

/** Exclui o programa inteiro (exclusão lógica, para sincronizar). */
export function excluirPrograma(programaId: string): Promise<void> {
  return emTransacao(async () => {
    for (const s of await semanasDe(programaId)) {
      await excluirDiasDa(s.id)
      await repositorio.excluir('semanasPrograma', s.id)
    }
    await repositorio.excluir('programas', programaId)
  })
}

export async function adicionarDia(
  semana: SemanaPrograma,
  dados: { nome: string; diaSemana: DiaSemana | null },
): Promise<DiaTreino> {
  const dias = await diasDa(semana.id)
  return repositorio.criar('diasTreino', {
    programaId: semana.programaId,
    semanaId: semana.id,
    nome: dados.nome.trim(),
    diaSemana: dados.diaSemana,
    ordem: dias.reduce((maior, d) => Math.max(maior, d.ordem + 1), 0),
  })
}

/** Nome sugerido para o próximo dia: Treino A, B, C… */
export function nomeSugeridoDia(quantidade: number): string {
  return `Treino ${String.fromCharCode(65 + (quantidade % 26))}`
}
