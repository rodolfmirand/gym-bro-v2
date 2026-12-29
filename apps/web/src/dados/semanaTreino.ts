// Semana de treino (S3.6, ADR-0042): o que foi feito ou pulado na semana do calendário, os pulos a registrar e o
// próximo dia do rodízio. Funções puras: recebem a estrutura, as sessões e o horário.
import {
  diaSemanaDe,
  indiceSemanaAtual,
  inicioDaSemana,
  type DiaTreino,
  type SemanaPrograma,
  type Sessao,
} from '@gymbro/shared'

/** Quantos dias para trás a verificação de pulos olha, no máximo. */
export const JANELA_PULOS_DIAS = 14

/** Meia-noite do dia de `instante`, no fuso do aparelho. */
export function inicioDoDia(instante: number): Date {
  const data = new Date(instante)
  data.setHours(0, 0, 0, 0)
  return data
}

/** "AAAA-MM-DD" no fuso do aparelho. */
export function chaveData(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

/** Id fixo do registro de pulo: verificar duas vezes, ou em dois aparelhos, não duplica (ADR-0042). */
export function idPulo(diaTreinoId: string, data: Date): string {
  return `pulo:${diaTreinoId}:${chaveData(data)}`
}

/** Meia-noite de cada dia da semana de `agora`, da segunda até o próprio dia. */
export function datasDaSemanaAteHoje(agora: number): Date[] {
  const hoje = inicioDoDia(agora).getTime()
  const datas: Date[] = []
  // setDate (e não somar milissegundos) por causa da troca de horário de verão.
  for (const d = inicioDaSemana(agora); d.getTime() <= hoje; d.setDate(d.getDate() + 1))
    datas.push(new Date(d))
  return datas
}

/** A semana do calendário de `instante`: da segunda (inclusive) à segunda seguinte (exclusive). */
function janelaDaSemana(instante: number): { inicio: number; fim: number } {
  const inicio = inicioDaSemana(instante)
  const fim = new Date(inicio)
  fim.setDate(fim.getDate() + 7)
  return { inicio: inicio.getTime(), fim: fim.getTime() }
}

export type EstadoDia = {
  /** Sessão finalizada (não pulada) do dia nesta semana, a mais recente; `null` se não há. */
  feito: Sessao | null
  pulado: boolean
}

/**
 * Feito e pulado de cada `DiaTreino` (por id) na semana do calendário de `agora` (ADR-0042). `sessoes` são as do
 * programa, sem as excluídas. Um dia feito não conta como pulado.
 */
export function estadoDaSemana(sessoes: Sessao[], agora: number): Map<string, EstadoDia> {
  const { inicio, fim } = janelaDaSemana(agora)
  const estados = new Map<string, EstadoDia>()
  const daSemana = sessoes
    .filter((s) => s.diaTreinoId !== null && s.iniciadaEm >= inicio && s.iniciadaEm < fim)
    .sort((a, b) => a.iniciadaEm - b.iniciadaEm)
  for (const s of daSemana) {
    const id = s.diaTreinoId as string
    const estado = estados.get(id) ?? { feito: null, pulado: false }
    if (s.pulada) estado.pulado = true
    else if (s.terminadaEm !== null) estado.feito = s
    estados.set(id, estado)
  }
  for (const estado of estados.values()) if (estado.feito) estado.pulado = false
  return estados
}

export type Pulo = { id: string; dia: DiaTreino; data: Date; deload: boolean }

/**
 * Dias planejados que ficaram pulados (ADR-0042): desde a ativação do programa (no máximo 14 dias para trás) até
 * ontem, o dia com aquele dia da semana, na semana do programa daquela data, sem sessão (em andamento ou
 * finalizada) dele desde a segunda daquela semana. Inclui os já registrados: quem grava ignora os que existem.
 * Rodízio e treino livre nunca ficam pulados.
 */
export function pulosPendentes({
  inicioEm,
  repetirDesde,
  ativadoEm,
  semanas,
  diasPorSemana,
  sessoes,
  agora,
}: {
  inicioEm: number | null
  repetirDesde: number
  ativadoEm: number | null
  semanas: SemanaPrograma[]
  /** Dias de cada semana, já ordenados. */
  diasPorSemana: Map<string, DiaTreino[]>
  /** Sessões do programa, sem as excluídas. */
  sessoes: Sessao[]
  agora: number
}): Pulo[] {
  if (ativadoEm === null || semanas.length === 0) return []
  const hoje = inicioDoDia(agora)
  const limite = new Date(hoje)
  limite.setDate(limite.getDate() - JANELA_PULOS_DIAS)
  const treinos = sessoes.filter((s) => !s.pulada && s.diaTreinoId !== null)

  const pulos: Pulo[] = []
  for (
    const d = inicioDoDia(Math.max(ativadoEm, limite.getTime()));
    d < hoje;
    d.setDate(d.getDate() + 1)
  ) {
    const instante = d.getTime()
    const semana = semanas[indiceSemanaAtual({ inicioEm, repetirDesde }, semanas.length, instante)]
    if (!semana) continue
    // Dois dias no mesmo dia da semana: vale o primeiro, como no treino de hoje (ADR-0035).
    const diaSemana = diaSemanaDe(d)
    const dia = (diasPorSemana.get(semana.id) ?? []).find((x) => x.diaSemana === diaSemana)
    if (!dia) continue
    const { inicio, fim } = janelaDaSemana(instante)
    const treinou = treinos.some(
      (s) => s.diaTreinoId === dia.id && s.iniciadaEm >= inicio && s.iniciadaEm < fim,
    )
    if (!treinou)
      pulos.push({ id: idPulo(dia.id, d), dia, data: new Date(d), deload: semana.deload })
  }
  return pulos
}

/**
 * Rodízio (ADR-0042): o dia depois do último treino finalizado do programa, na ordem da semana, voltando ao
 * primeiro depois do último. Sem histórico (ou se o dia do último treino não existe mais), o primeiro.
 * Se o último treino foi de outra semana do programa, vale a mesma posição na semana atual.
 */
export function proximoDoRodizio(
  dias: DiaTreino[],
  diasPorSemana: Map<string, DiaTreino[]>,
  sessoes: Sessao[],
): DiaTreino | null {
  const ultima = sessoes
    .filter((s) => !s.pulada && s.terminadaEm !== null && s.diaTreinoId !== null)
    .sort((a, b) => b.iniciadaEm - a.iniciadaEm)[0]
  let posicao = -1
  if (ultima)
    for (const lista of diasPorSemana.values()) {
      posicao = lista.findIndex((d) => d.id === ultima.diaTreinoId)
      if (posicao >= 0) break
    }
  if (posicao < 0) return dias[0] ?? null
  return dias[(posicao + 1) % dias.length] ?? null
}
