// Diferenças entre o treino feito e o dia da ficha, e como levá-las para um dia (ADR-0065).
import type { ExercicioPrescrito } from '../modelo/programa'
import type { ExercicioSessao, SerieExecutada } from '../modelo/sessao'

/** Uma diferença entre o treino e a ficha, que o usuário pode aceitar ou não. */
export type MudancaFicha =
  | { tipo: 'troca'; prescritoId: string; de: string; para: string; exercicioSessaoId: string }
  | { tipo: 'entra'; exercicioId: string; exercicioSessaoId: string }
  /** `removido`: tirado do treino pelo usuário; senão, ficou no treino sem nenhuma série feita. */
  | { tipo: 'sai'; prescritoId: string; exercicioId: string; removido: boolean }

type Prescrito = Pick<ExercicioPrescrito, 'id' | 'exercicioId' | 'grupoSuperset' | 'createdAt'>
type DaSessao = Pick<ExercicioSessao, 'id' | 'exercicioId' | 'exercicioPrescritoId'>
/** Série ou aeróbico feito (ADR-0070). */
type Feita = Pick<SerieExecutada, 'exercicioSessaoId' | 'exercicioId'>

/**
 * O que mudou no treino em relação ao dia da ficha como ele está agora: depois de aplicada, a mudança some da lista.
 * Vazia se só ficaram exercícios por fazer. As listas vêm em ordem e sem os excluídos.
 */
export function mudancasDaFicha({
  dia,
  sessao,
  feitas,
  iniciadaEm,
}: {
  dia: Prescrito[]
  sessao: DaSessao[]
  feitas: Feita[]
  iniciadaEm: number
}): MudancaFicha[] {
  const porId = new Map(dia.map((p) => [p.id, p]))
  // Exercícios da ficha que já têm um correspondente no treino.
  const usados = new Set(sessao.flatMap((e) => e.exercicioPrescritoId ?? []))
  const trocas: MudancaFicha[] = []
  const entram: MudancaFicha[] = []
  const saem: MudancaFicha[] = []

  for (const e of sessao) {
    const doExercicio = feitas.filter((f) => f.exercicioSessaoId === e.id)
    // Séries feitas antes de uma troca são do exercício antigo (ADR-0038): só contam as do atual.
    const feito = doExercicio.some((f) => f.exercicioId === e.exercicioId)

    if (e.exercicioPrescritoId === null) {
      if (!feito) continue
      const igual = dia.find((p) => !usados.has(p.id) && p.exercicioId === e.exercicioId)
      if (igual) usados.add(igual.id)
      else entram.push({ tipo: 'entra', exercicioId: e.exercicioId, exercicioSessaoId: e.id })
      continue
    }
    const p = porId.get(e.exercicioPrescritoId)
    // Saiu da ficha depois de o treino começar: a ficha já foi decidida lá.
    if (!p) continue
    if (feito && e.exercicioId !== p.exercicioId)
      trocas.push({
        tipo: 'troca',
        prescritoId: p.id,
        de: p.exercicioId,
        para: e.exercicioId,
        exercicioSessaoId: e.id,
      })
    else if (doExercicio.length === 0)
      saem.push({ tipo: 'sai', prescritoId: p.id, exercicioId: p.exercicioId, removido: false })
  }

  for (const p of dia)
    // Exercício posto na ficha durante o treino não foi removido dele.
    if (!usados.has(p.id) && p.createdAt <= iniciadaEm)
      saem.push({ tipo: 'sai', prescritoId: p.id, exercicioId: p.exercicioId, removido: true })

  const mudancas = [...trocas, ...entram, ...saem]
  return mudancas.some((m) => m.tipo !== 'sai' || m.removido) ? mudancas : []
}

/** O que fazer num dia da ficha para ele receber as mudanças. */
export type PlanoDoDia = {
  trocas: { prescritoId: string; exercicioSessaoId: string }[]
  saem: string[]
  /** O dia depois das mudanças: exercícios que já estavam nele e os que entram, em ordem. */
  ordem: ({ prescritoId: string } | { exercicioSessaoId: string })[]
}

/**
 * Leva as mudanças do dia treinado (`origem`) para `destino`: o próprio dia ou o correspondente de outra semana. Em
 * outra semana, cada exercício é achado pelo cadastro (o 1º supino de lá é o 1º supino daqui); o que não existe lá é
 * ignorado, e o que já existe não entra de novo.
 */
export function planejarDia({
  origem,
  destino,
  sessao,
  mudancas,
}: {
  origem: Prescrito[]
  destino: Prescrito[]
  sessao: DaSessao[]
  mudancas: MudancaFicha[]
}): PlanoDoDia {
  const mesmoDia = origem.some((p) => destino.some((d) => d.id === p.id))
  /** O exercício de `destino` que corresponde a um de `origem`. */
  const correspondente = (prescritoId: string): Prescrito | undefined => {
    if (mesmoDia) return destino.find((d) => d.id === prescritoId)
    const p = origem.find((x) => x.id === prescritoId)
    if (!p) return undefined
    const iguais = (lista: Prescrito[]) => lista.filter((x) => x.exercicioId === p.exercicioId)
    return iguais(destino)[iguais(origem).indexOf(p)]
  }

  const trocas: PlanoDoDia['trocas'] = []
  const saem = new Set<string>()
  const cadastro = new Map(destino.map((d) => [d.id, d.exercicioId]))
  for (const m of mudancas) {
    if (m.tipo === 'entra') continue
    const alvo = correspondente(m.prescritoId)
    if (!alvo) continue
    if (m.tipo === 'sai') {
      saem.add(alvo.id)
      cadastro.delete(alvo.id)
    } else {
      trocas.push({ prescritoId: alvo.id, exercicioSessaoId: m.exercicioSessaoId })
      cadastro.set(alvo.id, m.para)
    }
  }

  type Item = { id: string; novo: boolean; grupo: string | null }
  const lista: Item[] = destino
    .filter((d) => !saem.has(d.id))
    .map((d) => ({ id: d.id, novo: false, grupo: d.grupoSuperset }))
  const entram = new Map(
    mudancas.flatMap((m) => (m.tipo === 'entra' ? [[m.exercicioSessaoId, m] as const] : [])),
  )
  for (const [i, e] of sessao.entries()) {
    const novo = entram.get(e.id)
    if (!novo) continue
    if (!mesmoDia && [...cadastro.values()].includes(novo.exercicioId)) continue
    // Depois do exercício mais próximo que veio antes dele no treino e está neste dia.
    let posicao = 0
    for (let k = i - 1; k >= 0; k--) {
      const antes = sessao[k]
      if (!antes) continue
      const id = antes.exercicioPrescritoId
        ? correspondente(antes.exercicioPrescritoId)?.id
        : antes.id
      const achado = lista.findIndex((x) => x.id === id)
      if (achado === -1) continue
      posicao = achado + 1
      break
    }
    // Não entra no meio de um superset.
    while (
      posicao > 0 &&
      lista[posicao - 1]?.grupo != null &&
      lista[posicao]?.grupo === lista[posicao - 1]?.grupo
    )
      posicao++
    lista.splice(posicao, 0, { id: e.id, novo: true, grupo: null })
  }

  return {
    trocas,
    saem: [...saem],
    ordem: lista.map((x) => (x.novo ? { exercicioSessaoId: x.id } : { prescritoId: x.id })),
  }
}
