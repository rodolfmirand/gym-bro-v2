// Sugestão de carga na web (S4.3, ADR-0046): junta a regra da ficha, o histórico e o arredondamento de cada
// exercício da sessão. As contas ficam no shared (`progressaoDupla`, `e1rmAtual`, `cargaPorRpe`…).
import {
  arredondarCarga,
  e1rmAtual,
  incrementoPadraoKg,
  progressaoDupla,
  sessaoDeReferencia,
  type AlvoSerie,
  type Exercicio,
  type ExercicioPrescrito,
  type ExercicioSessao,
  type ModoCarga,
  type MotivoProgressao,
  type SerieExecutada,
  type Sessao,
  type TabelaAnilhas,
} from '@gymbro/shared'
import { formatarNumero } from '../ui/formato'

/** O que a regra de progressão diz de um exercício da sessão. */
export type ProgressaoExercicio = {
  /** Progressão dupla: carga e reps por posição no plano; `null` se não se aplica. */
  dupla: Map<number, AlvoSerie> | null
  /** e1RM atual, na carga do movimento; `null` sem histórico com e1RM. */
  e1rmKg: number | null
  /** A regra é "RPE alvo" e não é deload: as séries com RPE alvo têm a carga pelo e1RM. */
  usaRpe: boolean
  /** Leva uma carga calculada (no modo do exercício) para uma carga que dá para montar. */
  arredondar: (kg: number) => number
  motivo: MotivoProgressao | null
}

export function progressaoDoExercicio({
  sessao,
  exercicioSessao: e,
  exercicio,
  prescrito,
  historico,
  deloads,
  barra,
}: {
  sessao: Pick<Sessao, 'id' | 'iniciadaEm' | 'deload'>
  exercicioSessao: ExercicioSessao
  exercicio: Exercicio | undefined
  prescrito: ExercicioPrescrito | undefined
  historico: SerieExecutada[]
  deloads: Set<string>
  /** Barra para as anilhas; só no equipamento Barra (ADR-0041). */
  barra: { pesoKg: number; tabela: TabelaAnilhas } | null
}): ProgressaoExercicio {
  const regra = prescrito?.regraProgressao ?? 'nenhuma'
  const incrementoKg =
    prescrito?.incrementoKg ?? (exercicio ? incrementoPadraoKg(exercicio.equipamento) : 2.5)
  const opcoes = { barra: e.modoCarga === 'total' ? barra : null, incrementoKg }
  const arredondar = (kg: number) => arredondarCarga(kg, opcoes)
  const e1rmKg = e1rmAtual(historico, {
    sessaoId: sessao.id,
    inicioEm: sessao.iniciadaEm,
    modoCarga: e.modoCarga,
  })

  const dupla =
    regra === 'dupla' && !sessao.deload
      ? progressaoDupla(
          e.series,
          sessaoDeReferencia(historico, (id) => id === sessao.id || deloads.has(id)),
          { modoCarga: e.modoCarga, incrementoKg, arredondar },
        )
      : null
  const usaRpe = regra === 'rpe' && !sessao.deload
  const trabalho = e.series.filter((s) => s.tipo !== 'aquecimento')

  let motivo: MotivoProgressao | null = null
  if (sessao.deload && regra !== 'nenhuma') motivo = { tipo: 'deload' }
  else if (dupla) motivo = dupla.motivo
  else if (e1rmKg !== null && usaRpe && trabalho.some((s) => s.rpeAlvo !== null))
    motivo = { tipo: 'rpe', e1rmKg }
  else if (e1rmKg !== null && e.series.some((s) => s.percentual1RM !== null))
    motivo = { tipo: 'percentual', e1rmKg }

  return { dupla: dupla?.alvos ?? null, e1rmKg, usaRpe, arredondar, motivo }
}

const kg = (valor: number, casas = 2) => `${formatarNumero(valor, casas)} kg`

/** O motivo da sugestão, para a linha do card (ADR-0046). */
export function textoMotivo(m: MotivoProgressao, modoCarga: ModoCarga): string {
  switch (m.tipo) {
    case 'subiu': {
      const mais = `+${kg(m.incrementoKg)}${modoCarga === 'por_lado' ? ' por lado' : ''}`
      if (m.topo === null) return `Bateu o topo da faixa em todas as séries: ${mais}`
      return m.repsFixas
        ? `Fez as ${m.topo} reps em todas as séries: ${mais}`
        : `Bateu ${m.topo} reps em todas as séries: ${mais}`
    }
    case 'manteve':
      return `Mesma carga; busque mais reps, até ${m.topo ?? 'o topo da faixa'}`
    case 'rpe':
      return `Carga para o RPE alvo pelo e1RM de ${kg(m.e1rmKg, 1)}`
    case 'percentual':
      return `Carga pelo % do e1RM de ${kg(m.e1rmKg, 1)}`
    case 'deload':
      return 'Deload: sem progressão hoje'
  }
}
