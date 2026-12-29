// Programas de treino (S2.1, ADR-0028): programa → semanas → dias → exercícios prescritos.
import {
  DiaSemana,
  META_INICIAL,
  indiceSemanaAtual,
  inicioParaSemana,
  primeiraSemanaRepetida,
  programaAtivoVencedor,
  type DiaTreino,
  type Exercicio,
  type ExercicioPrescrito,
  type Programa,
  type SemanaPrograma,
  type SeriePrescrita,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from './banco'
import { repositorio } from './repositorio'
import { SEMANAS_MODELO, type Modelo } from './modelos'
import { juntarComProximo, normalizarGrupos, separarDoGrupo } from './superset'

/** Limite de semanas de um programa (`ordem` vai de 0 a 51). */
export const MAX_SEMANAS = 52

const ordemDiaSemana = DiaSemana.options

/** Escrita em várias tabelas de uma vez; inclui o meta, que o repositório também usa. */
function emTransacao<T>(fn: () => Promise<T>): Promise<T> {
  return banco.transaction(
    'rw',
    [
      banco.programas,
      banco.semanasPrograma,
      banco.diasTreino,
      banco.exerciciosPrescritos,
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
    // Só um aparece como ativo, mesmo que o banco tenha mais de um marcado (ADR-0058).
    const ativoId = programaAtivoVencedor(vivos(programas))?.id
    return vivos(programas)
      .map((p) => (p.ativo && p.id !== ativoId ? { ...p, ativo: false } : p))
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

async function carregarEstrutura(id: string): Promise<EstruturaPrograma | null> {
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
}

export function useEstruturaPrograma(id: string | undefined): EstruturaPrograma | null | undefined {
  return useLiveQuery(() => (id ? carregarEstrutura(id) : null), [id])
}

/** Estrutura do programa ativo (ADR-0035); `null` se nenhum está ativo, `undefined` enquanto carrega. */
export function useProgramaAtivo(): EstruturaPrograma | null | undefined {
  return useLiveQuery(async () => {
    const ativo = programaAtivoVencedor(vivos(await banco.programas.toArray()))
    return ativo ? carregarEstrutura(ativo.id) : null
  })
}

/**
 * Ativa o programa com `indiceSemana` (0 = semana 1) como a semana atual e desativa o que estava ativo, na mesma
 * transação: só um fica ativo (ADR-0023, ADR-0035). Também serve para mudar a semana atual do programa ativo.
 */
export function ativarPrograma(id: string, indiceSemana: number): Promise<void> {
  return emTransacao(async () => {
    const outros = vivos(await banco.programas.toArray()).filter((p) => p.ativo && p.id !== id)
    for (const p of outros) await repositorio.editar('programas', p.id, { ativo: false })
    await repositorio.editar('programas', id, {
      ativo: true,
      inicioEm: inicioParaSemana(indiceSemana),
      ativadoEm: Date.now(),
    })
  })
}

/**
 * Muda a partir de que semana (0 = semana 1) o programa se repete (ADR-0069). No programa ativo, a semana atual
 * continua a mesma: o início é refeito a partir dela.
 */
export function definirRepeticao(id: string, repetirDesde: number): Promise<void> {
  return emTransacao(async () => {
    const programa = await repositorio.obter('programas', id)
    if (!programa || programa.repetirDesde === repetirDesde) return
    const atual = indiceSemanaAtual(programa, (await semanasDe(id)).length)
    await repositorio.editar('programas', id, { repetirDesde })
    if (programa.ativo) await ativarPrograma(id, atual)
  })
}

/** Desativa o programa; o `inicioEm` fica, mas a semana é perguntada de novo ao ativar (ADR-0035). */
export async function desativarPrograma(id: string): Promise<void> {
  await repositorio.editar('programas', id, { ativo: false })
}

/** Cria o programa já com a semana 1, vazia. */
export function criarPrograma(dados: { nome: string; descricao: string }): Promise<Programa> {
  return emTransacao(async () => {
    const programa = await repositorio.criar('programas', {
      nome: dados.nome.trim(),
      descricao: dados.descricao.trim(),
      ativo: false,
      inicioEm: null,
      repetirDesde: 0,
      ativadoEm: null,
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

export async function semanasDe(programaId: string): Promise<SemanaPrograma[]> {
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
    await copiarExercicios(dia.id, novoDia.id)
  }
}

async function copiarExercicios(origemDiaId: string, destinoDiaId: string) {
  for (const ex of await exerciciosDo(origemDiaId)) {
    const { id: _id, createdAt: _c, updatedAt: _u, deletedAt: _d, deviceId: _a, ...resto } = ex
    await repositorio.criar('exerciciosPrescritos', { ...resto, diaTreinoId: destinoDiaId })
  }
}

/** Copia a semana escolhida (dias e exercícios) para uma semana nova no fim do programa (ADR-0029). */
export function duplicarSemana(semanaId: string): Promise<SemanaPrograma> {
  return emTransacao(async () => {
    const origem = await repositorio.obter('semanasPrograma', semanaId)
    if (!origem) throw new Error('Semana não encontrada.')
    const semanas = await semanasDe(origem.programaId)
    if (semanas.length >= MAX_SEMANAS)
      throw new Error(`Um programa pode ter até ${MAX_SEMANAS} semanas.`)
    const nova = await repositorio.criar('semanasPrograma', {
      programaId: origem.programaId,
      ordem: semanas.length,
      deload: origem.deload,
    })
    await copiarDias(origem.id, nova)
    return nova
  })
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
    // A repetição continua começando na mesma semana ou, se foi ela que saiu, na que ficou no lugar (ADR-0069).
    const programa = await repositorio.obter('programas', semana.programaId)
    if (programa) {
      const { repetirDesde } = programa
      const nova = primeiraSemanaRepetida(
        semana.ordem < repetirDesde ? repetirDesde - 1 : repetirDesde,
        semanas.length - 1,
      )
      if (nova !== repetirDesde)
        await repositorio.editar('programas', programa.id, { repetirDesde: nova })
    }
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

/** Exclui o programa inteiro (exclusão lógica). */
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

// ---- Editor do dia (S2.2, ADR-0029) ----

/** Prescrição inicial de um exercício novo na ficha; ajustada depois na S2.3. */
export const PRESCRICAO_INICIAL = {
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSegundos: 120,
} as const

export function seriesIniciais(): SeriePrescrita[] {
  return Array.from({ length: PRESCRICAO_INICIAL.series }, () => ({
    tipo: 'trabalho' as const,
    repsMin: PRESCRICAO_INICIAL.repsMin,
    repsMax: PRESCRICAO_INICIAL.repsMax,
    cargaKg: null,
    rpeAlvo: null,
    percentual1RM: null,
  }))
}

/** Tudo o que o editor do dia mostra; `null` se o dia (ou o programa) não existe mais. */
export type EditorDia = {
  programa: Programa
  semana: SemanaPrograma
  /** Todas as semanas do programa, em ordem (para copiar o dia para as seguintes). */
  semanas: SemanaPrograma[]
  dia: DiaTreino
  /** Outros dias da mesma semana (para não repetir o dia da semana). */
  outrosDias: DiaTreino[]
  exercicios: { prescrito: ExercicioPrescrito; exercicio: Exercicio | undefined }[]
}

export function useEditorDia(diaId: string | undefined): EditorDia | null | undefined {
  return useLiveQuery(async () => {
    if (!diaId) return null
    const dia = await repositorio.obter('diasTreino', diaId)
    if (!dia) return null
    const [programa, semana] = await Promise.all([
      repositorio.obter('programas', dia.programaId),
      repositorio.obter('semanasPrograma', dia.semanaId),
    ])
    if (!programa || !semana) return null
    const [semanas, diasDaSemana, prescritos] = await Promise.all([
      semanasDe(programa.id),
      diasDa(semana.id),
      exerciciosDo(dia.id),
    ])
    prescritos.sort((a, b) => a.ordem - b.ordem)
    const cadastro = await banco.exercicios.bulkGet(prescritos.map((p) => p.exercicioId))
    return {
      programa,
      semana,
      semanas,
      dia,
      outrosDias: diasDaSemana.filter((d) => d.id !== dia.id),
      exercicios: prescritos.map((prescrito, i) => ({ prescrito, exercicio: cadastro[i] })),
    }
  }, [diaId])
}

export async function editarDia(
  diaId: string,
  dados: { nome: string; diaSemana: DiaSemana | null },
): Promise<void> {
  await repositorio.editar('diasTreino', diaId, {
    nome: dados.nome.trim(),
    diaSemana: dados.diaSemana,
  })
}

/** Cópia do dia na mesma semana, no próximo dia da semana livre (ou sem dia fixo, se não houver). */
export function duplicarDia(diaId: string): Promise<DiaTreino> {
  return emTransacao(async () => {
    const dia = await repositorio.obter('diasTreino', diaId)
    if (!dia) throw new Error('Dia não encontrado.')
    const dias = await diasDa(dia.semanaId)
    const usados = new Set(dias.map((d) => d.diaSemana))
    const ordem = DiaSemana.options
    const inicio = dia.diaSemana ? ordem.indexOf(dia.diaSemana) + 1 : 0
    const livre =
      Array.from({ length: ordem.length }, (_, k) => ordem[(inicio + k) % ordem.length]).find(
        (d) => d && !usados.has(d),
      ) ?? null
    const novo = await repositorio.criar('diasTreino', {
      programaId: dia.programaId,
      semanaId: dia.semanaId,
      nome: `${dia.nome.slice(0, 72)} (cópia)`,
      diaSemana: dia.diaSemana ? livre : null,
      ordem: dias.reduce((maior, d) => Math.max(maior, d.ordem + 1), 0),
    })
    await copiarExercicios(dia.id, novo.id)
    return novo
  })
}

export function removerDia(diaId: string): Promise<void> {
  return emTransacao(async () => {
    for (const ex of await exerciciosDo(diaId))
      await repositorio.excluir('exerciciosPrescritos', ex.id)
    await repositorio.excluir('diasTreino', diaId)
  })
}

/** Adiciona os exercícios no fim do dia, na ordem dada, com a prescrição inicial. */
export function adicionarExercicios(diaId: string, exercicios: Exercicio[]): Promise<void> {
  return emTransacao(async () => {
    const atuais = await exerciciosDo(diaId)
    let ordem = atuais.reduce((maior, e) => Math.max(maior, e.ordem + 1), 0)
    for (const exercicio of exercicios) {
      await repositorio.criar('exerciciosPrescritos', {
        diaTreinoId: diaId,
        exercicioId: exercicio.id,
        ordem: ordem++,
        grupoSuperset: null,
        descansoSegundos: exercicio.aerobico ? 0 : PRESCRICAO_INICIAL.descansoSegundos,
        modoCarga: exercicio.modoCargaPadrao,
        regraProgressao: exercicio.aerobico ? 'nenhuma' : 'dupla',
        incrementoKg: null,
        series: exercicio.aerobico ? [] : seriesIniciais(),
        metaAerobica: exercicio.aerobico ? { ...META_INICIAL } : null,
        notas: '',
      })
    }
  })
}

/** Exercícios do dia na ordem atual. */
export async function exerciciosEmOrdem(diaId: string): Promise<ExercicioPrescrito[]> {
  return (await exerciciosDo(diaId)).sort((a, b) => a.ordem - b.ordem)
}

/** Grava a ordem (posição na lista) e os grupos, mexendo só no que mudou. */
export async function gravarOrdem(lista: ExercicioPrescrito[], grupos: (string | null)[]) {
  for (const [ordem, ex] of lista.entries()) {
    const grupoSuperset = grupos[ordem] ?? null
    if (ex.ordem !== ordem || ex.grupoSuperset !== grupoSuperset)
      await repositorio.editar('exerciciosPrescritos', ex.id, { ordem, grupoSuperset })
  }
}

/** Nova ordem dos exercícios do dia (arrastar ou subir/descer); grupos que se desfizeram são limpos. */
export function reordenarExercicios(diaId: string, ids: string[]): Promise<void> {
  return emTransacao(async () => {
    const atuais = new Map((await exerciciosEmOrdem(diaId)).map((e) => [e.id, e]))
    const lista = ids.map((id) => atuais.get(id)).filter((e) => e !== undefined)
    // Algum exercício que não veio na lista (ex.: adicionado em outro aparelho) vai para o fim.
    for (const e of atuais.values()) if (!ids.includes(e.id)) lista.push(e)
    await gravarOrdem(lista, normalizarGrupos(lista))
  })
}

/**
 * Move o exercício para outro dia, na posição `indice` (editor de PC, ADR-0055). Ele sai do superset em que
 * estava (o grupo é do dia) e os dois dias são renumerados.
 */
export function moverExercicioParaDia(
  prescritoId: string,
  diaDestinoId: string,
  indice: number,
): Promise<void> {
  return emTransacao(async () => {
    const ex = await repositorio.obter('exerciciosPrescritos', prescritoId)
    if (!ex || ex.diaTreinoId === diaDestinoId) return
    const origem = (await exerciciosEmOrdem(ex.diaTreinoId)).filter((e) => e.id !== prescritoId)
    const destino = await exerciciosEmOrdem(diaDestinoId)
    const posicao = Math.min(Math.max(indice, 0), destino.length)
    await repositorio.editar('exerciciosPrescritos', prescritoId, {
      diaTreinoId: diaDestinoId,
      ordem: posicao,
      grupoSuperset: null,
    })
    destino.splice(posicao, 0, {
      ...ex,
      diaTreinoId: diaDestinoId,
      ordem: posicao,
      grupoSuperset: null,
    })
    await gravarOrdem(origem, normalizarGrupos(origem))
    await gravarOrdem(destino, normalizarGrupos(destino))
  })
}

export type ExercicioDoDia = { prescrito: ExercicioPrescrito; exercicio: Exercicio | undefined }

/** Exercícios de cada dia da semana, em ordem, com o cadastro (editor de PC, ADR-0055). */
export function useExerciciosDaSemana(
  semanaId: string | undefined,
): Map<string, ExercicioDoDia[]> | undefined {
  return useLiveQuery(async () => {
    const porDia = new Map<string, ExercicioDoDia[]>()
    if (!semanaId) return porDia
    const dias = await diasDa(semanaId)
    const prescritos = vivos(
      await banco.exerciciosPrescritos
        .where('diaTreinoId')
        .anyOf(dias.map((d) => d.id))
        .toArray(),
    ).sort((a, b) => a.ordem - b.ordem)
    const cadastro = await banco.exercicios.bulkGet(prescritos.map((p) => p.exercicioId))
    for (const d of dias) porDia.set(d.id, [])
    prescritos.forEach((prescrito, i) =>
      porDia.get(prescrito.diaTreinoId)?.push({ prescrito, exercicio: cadastro[i] }),
    )
    return porDia
  }, [semanaId])
}

export function removerExercicio(prescritoId: string): Promise<void> {
  return emTransacao(async () => {
    const ex = await repositorio.obter('exerciciosPrescritos', prescritoId)
    if (!ex) return
    await repositorio.excluir('exerciciosPrescritos', prescritoId)
    const lista = await exerciciosEmOrdem(ex.diaTreinoId)
    await gravarOrdem(lista, normalizarGrupos(lista))
  })
}

async function mudarGrupo(
  prescritoId: string,
  mudar: (lista: ExercicioPrescrito[], indice: number) => (string | null)[],
) {
  return emTransacao(async () => {
    const ex = await repositorio.obter('exerciciosPrescritos', prescritoId)
    if (!ex) return
    const lista = await exerciciosEmOrdem(ex.diaTreinoId)
    const indice = lista.findIndex((e) => e.id === prescritoId)
    if (indice >= 0) await gravarOrdem(lista, mudar(lista, indice))
  })
}

/** Superset com o exercício seguinte (ADR-0029). */
export const juntarExercicioComProximo = (prescritoId: string) =>
  mudarGrupo(prescritoId, juntarComProximo)

export const separarExercicio = (prescritoId: string) => mudarGrupo(prescritoId, separarDoGrupo)

/**
 * O dia correspondente a `dia` em outra semana (ADR-0029): o do mesmo dia da semana; para dias sem dia fixo, o da
 * mesma posição.
 */
export async function diaCorrespondente(
  dia: DiaTreino,
  semanaId: string,
): Promise<DiaTreino | undefined> {
  const dias = await diasDa(semanaId)
  if (dia.diaSemana) return dias.find((d) => d.diaSemana === dia.diaSemana)
  const semFixo = (lista: DiaTreino[]) =>
    lista.filter((d) => d.diaSemana === null).sort((a, b) => a.ordem - b.ordem)
  const posicao = semFixo(await diasDa(dia.semanaId)).findIndex((d) => d.id === dia.id)
  return semFixo(dias)[posicao]
}

/**
 * Substitui o dia correspondente nas semanas escolhidas por uma cópia deste (ADR-0029). Se a semana não tem esse
 * dia, ele é criado.
 */
export function copiarDiaParaSemanas(diaId: string, semanaIds: string[]): Promise<void> {
  return emTransacao(async () => {
    const dia = await repositorio.obter('diasTreino', diaId)
    if (!dia) throw new Error('Dia não encontrado.')
    for (const semanaId of semanaIds) {
      if (semanaId === dia.semanaId) continue
      const dias = await diasDa(semanaId)
      const alvo = await diaCorrespondente(dia, semanaId)
      let destinoId: string
      if (alvo) {
        for (const ex of await exerciciosDo(alvo.id))
          await repositorio.excluir('exerciciosPrescritos', ex.id)
        if (alvo.nome !== dia.nome)
          await repositorio.editar('diasTreino', alvo.id, { nome: dia.nome })
        destinoId = alvo.id
      } else {
        const novo = await repositorio.criar('diasTreino', {
          programaId: dia.programaId,
          semanaId,
          nome: dia.nome,
          diaSemana: dia.diaSemana,
          ordem: dias.reduce((maior, d) => Math.max(maior, d.ordem + 1), 0),
        })
        destinoId = novo.id
      }
      await copiarExercicios(dia.id, destinoId)
    }
  })
}

// ---- Prescrição (S2.3, ADR-0030) ----

/** Salva na hora uma mudança na prescrição de um exercício do dia. */
export async function editarPrescricao(
  prescritoId: string,
  mudancas: Partial<
    Pick<
      ExercicioPrescrito,
      | 'series'
      | 'metaAerobica'
      | 'descansoSegundos'
      | 'modoCarga'
      | 'notas'
      | 'regraProgressao'
      | 'incrementoKg'
    >
  >,
): Promise<void> {
  await repositorio.editar('exerciciosPrescritos', prescritoId, mudancas)
}

// ---- Modelos sugeridos (S2.5, ADR-0032) ----

/**
 * Cria um programa comum a partir do modelo: 4 semanas (a última de deload), com dias e exercícios. O modo de carga
 * vem de cada exercício; o incremento segue o padrão do equipamento.
 */
export async function criarProgramaDoModelo(modelo: Modelo): Promise<Programa> {
  const ids = [...new Set(modelo.dias.flatMap((d) => d.exercicios.map((e) => e.exercicioId)))]
  const cadastro = new Map(
    (await banco.exercicios.bulkGet(ids)).filter((e) => e !== undefined).map((e) => [e.id, e]),
  )
  return emTransacao(async () => {
    const programa = await repositorio.criar('programas', {
      nome: modelo.nome,
      descricao: modelo.descricao,
      ativo: false,
      inicioEm: null,
      repetirDesde: 0,
      ativadoEm: null,
      modeloOrigem: `modelo:${modelo.slug}`,
    })
    for (let ordemSemana = 0; ordemSemana < SEMANAS_MODELO; ordemSemana++) {
      const semana = await repositorio.criar('semanasPrograma', {
        programaId: programa.id,
        ordem: ordemSemana,
        deload: ordemSemana === SEMANAS_MODELO - 1,
      })
      for (const [ordemDia, diaModelo] of modelo.dias.entries()) {
        const dia = await repositorio.criar('diasTreino', {
          programaId: programa.id,
          semanaId: semana.id,
          nome: diaModelo.nome,
          diaSemana: diaModelo.diaSemana,
          ordem: ordemDia,
        })
        let ordem = 0
        for (const ex of diaModelo.exercicios) {
          const exercicio = cadastro.get(ex.exercicioId)
          // Exercício que não está no banco (não deveria acontecer com a biblioteca) fica de fora.
          if (!exercicio) continue
          await repositorio.criar('exerciciosPrescritos', {
            diaTreinoId: dia.id,
            exercicioId: ex.exercicioId,
            ordem: ordem++,
            grupoSuperset: null,
            descansoSegundos: ex.descansoSegundos,
            modoCarga: exercicio.modoCargaPadrao,
            regraProgressao: ex.regraProgressao,
            incrementoKg: null,
            series: ex.series(ordemSemana),
            metaAerobica: null,
            notas: '',
          })
        }
      }
    }
    return programa
  })
}
