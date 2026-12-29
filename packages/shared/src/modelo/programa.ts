import * as z from 'zod/mini'
import {
  DiaSemana,
  ModoCarga,
  RegraProgressao,
  Rpe,
  TipoSerie,
  type Equipamento,
} from './catalogos'
import { MetaAerobica } from './aerobico'
import { camposRegistro, Id, Instante, Kg } from './registro'

/**
 * Programa de treino (o que a aba Fichas lista). Só um fica ativo por vez (ADR-0023).
 * Estrutura: programa → semanas → dias → exercícios prescritos (ADR-0028).
 */
/** Cabe um programa explicado por inteiro, colado de outro lugar. */
export const MAX_DESCRICAO_PROGRAMA = 5000

export const Programa = z.object({
  ...camposRegistro,
  nome: z.string().check(z.trim(), z.minLength(1), z.maxLength(80)),
  descricao: z.string().check(z.maxLength(MAX_DESCRICAO_PROGRAMA)),
  ativo: z.boolean(),
  /** Início do programa, para saber a semana atual (ADR-0028); preenchido ao ativar. */
  inicioEm: z.nullable(Instante),
  /**
   * Primeira semana que se repete (0 = semana 1): depois da última, o programa volta para ela, sem fim (ADR-0069).
   */
  repetirDesde: z.int().check(z.gte(0), z.lte(51)),
  /**
   * Quando o programa foi ativado pela última vez (ADR-0042): os treinos pulados só contam a partir daqui.
   * `null` se nunca foi ativado.
   */
  ativadoEm: z.nullable(Instante),
  /** Modelo sugerido que deu origem ao programa, se houver (ex.: `modelo:5-3-1`). */
  modeloOrigem: z.nullable(z.string().check(z.maxLength(64))),
})
export type Programa = z.infer<typeof Programa>

type CandidatoAtivo = Pick<Programa, 'id' | 'ativo' | 'ativadoEm' | 'updatedAt'>

/**
 * O programa que vale como ativo (ADR-0058). Se o banco tiver mais de um marcado, vence a ativação mais recente
 * (`ativadoEm`), depois a escrita mais recente e, por fim, o maior `id`. Ignora os não ativos; passe só os vivos.
 */
export function programaAtivoVencedor<T extends CandidatoAtivo>(programas: T[]): T | undefined {
  let vencedor: T | undefined
  for (const p of programas) {
    if (!p.ativo) continue
    if (!vencedor) {
      vencedor = p
      continue
    }
    const diferenca =
      (p.ativadoEm ?? 0) - (vencedor.ativadoEm ?? 0) || p.updatedAt - vencedor.updatedAt
    if (diferenca > 0 || (diferenca === 0 && p.id > vencedor.id)) vencedor = p
  }
  return vencedor
}

/**
 * Semana de um programa (mesociclo), com os próprios dias e exercícios (ADR-0028): a semana 3 pode ter mais carga
 * que a 1; a de deload, menos séries.
 */
export const SemanaPrograma = z.object({
  ...camposRegistro,
  programaId: Id,
  /** 0 = semana 1. */
  ordem: z.int().check(z.gte(0), z.lte(51)),
  /** Deload programado nesta semana (ADR-0007). */
  deload: z.boolean(),
})
export type SemanaPrograma = z.infer<typeof SemanaPrograma>

/** Dia de treino de uma semana do programa (ex.: "Treino A — Peito e tríceps"). */
export const DiaTreino = z.object({
  ...camposRegistro,
  programaId: Id,
  semanaId: Id,
  nome: z.string().check(z.trim(), z.minLength(1), z.maxLength(80)),
  /** Dia da semana em que é feito; `null` para quem treina em rodízio sem dia fixo (ADR-0028). */
  diaSemana: z.nullable(DiaSemana),
  /** Ordem dentro da semana (rodízio, ou desempate de dois treinos no mesmo dia). */
  ordem: z.int().check(z.gte(0)),
})
export type DiaTreino = z.infer<typeof DiaTreino>

/**
 * Série prescrita, dentro do exercício prescrito. A prescrição é configurável (ADR-0007): reps fixas ou faixa, no
 * máximo um alvo de carga (carga fixa ou % do 1RM) e RPE alvo opcional (ADR-0030, ADR-0061); o que não se aplica
 * fica `null`.
 */
export const SeriePrescrita = z
  .object({
    tipo: TipoSerie,
    repsMin: z.int().check(z.gte(1), z.lte(100)),
    /** Igual a `repsMin` para reps fixas; maior para faixa (ex.: 8–12). */
    repsMax: z.int().check(z.gte(1), z.lte(100)),
    cargaKg: z.nullable(Kg),
    rpeAlvo: z.nullable(Rpe),
    /** % do 1RM, de 30 a 110. */
    percentual1RM: z.nullable(z.number().check(z.gte(30), z.lte(110))),
  })
  .check(
    z.refine((s) => s.repsMin <= s.repsMax, 'O mínimo de reps não pode passar do máximo.'),
    z.refine(
      (s) => s.cargaKg === null || s.percentual1RM === null,
      'A série tem carga fixa ou % do 1RM, não os dois.',
    ),
  )
export type SeriePrescrita = z.infer<typeof SeriePrescrita>

/** Exercício dentro de um dia de treino: séries prescritas ou, no aeróbico, a meta (ADR-0070). */
export const ExercicioPrescrito = z
  .object({
    ...camposRegistro,
    diaTreinoId: Id,
    exercicioId: Id,
    ordem: z.int().check(z.gte(0)),
    /** Exercícios do mesmo dia com o mesmo valor (ex.: "A") formam superset/biset. */
    grupoSuperset: z.nullable(z.string().check(z.minLength(1), z.maxLength(8))),
    descansoSegundos: z.int().check(z.gte(0), z.lte(1800)),
    /** Como a carga das séries é lida (ADR-0024); começa pelo padrão do exercício. */
    modoCarga: ModoCarga,
    regraProgressao: RegraProgressao,
    /**
     * Quanto a carga sobe na progressão (ADR-0031), no modo de carga do exercício (por lado em halteres).
     * `null` = padrão do equipamento (`incrementoPadraoKg`).
     */
    incrementoKg: z.nullable(z.number().check(z.gte(0.5), z.lte(20))),
    /** Vazia só no aeróbico. */
    series: z.array(SeriePrescrita).check(z.maxLength(30)),
    /** Só no aeróbico; `null` na musculação. */
    metaAerobica: z.nullable(MetaAerobica),
    notas: z.string().check(z.maxLength(500)),
  })
  .check(
    z.refine(
      (e) => (e.metaAerobica === null) === e.series.length > 0,
      'O exercício tem séries ou, no aeróbico, uma meta.',
    ),
  )
export type ExercicioPrescrito = z.infer<typeof ExercicioPrescrito>

/** Incremento padrão da progressão por equipamento (ADR-0031); halteres é por lado. */
export function incrementoPadraoKg(equipamento: Equipamento): number {
  switch (equipamento) {
    case 'halteres':
      return 2
    case 'kettlebell':
      return 4
    case 'maquina':
    case 'polia':
      return 5
    default:
      return 2.5
  }
}

const DIA_MS = 24 * 60 * 60 * 1000

/** Meia-noite da segunda-feira da semana de `instante`, no fuso do aparelho. */
export function inicioDaSemana(instante: number): Date {
  const data = new Date(instante)
  data.setHours(0, 0, 0, 0)
  // getDay: 0 = domingo; a semana começa na segunda (ADR-0028).
  data.setDate(data.getDate() - ((data.getDay() + 6) % 7))
  return data
}

/** Só o que diz em que semana o programa está. */
type CicloPrograma = Pick<Programa, 'inicioEm' | 'repetirDesde'>

/** `repetirDesde` dentro das semanas que existem. */
export function primeiraSemanaRepetida(repetirDesde: number, totalSemanas: number): number {
  return Math.max(0, Math.min(repetirDesde, totalSemanas - 1))
}

/**
 * Índice (0 = semana 1) da semana atual do programa (ADR-0028). A semana vira na segunda-feira; depois da última,
 * volta para a primeira das que se repetem (ADR-0069). Sem `inicioEm` (programa nunca ativado), é a semana 1.
 */
export function indiceSemanaAtual(
  { inicioEm, repetirDesde }: CicloPrograma,
  totalSemanas: number,
  agora: number = Date.now(),
): number {
  if (inicioEm === null || totalSemanas <= 0) return 0
  // Arredonda porque a troca de horário de verão deixa um dia com 23 ou 25 horas.
  const dias = Math.round(
    (inicioDaSemana(agora).getTime() - inicioDaSemana(inicioEm).getTime()) / DIA_MS,
  )
  const semanas = Math.floor(dias / 7)
  // Antes do início (só com o relógio do aparelho atrasado), conta para trás no ciclo inteiro.
  if (semanas < 0) return ((semanas % totalSemanas) + totalSemanas) % totalSemanas
  if (semanas < totalSemanas) return semanas
  const primeira = primeiraSemanaRepetida(repetirDesde, totalSemanas)
  return primeira + ((semanas - primeira) % (totalSemanas - primeira))
}

/** Índice da semana que vem depois da de índice `indice`: a seguinte ou, na última, a primeira que se repete. */
export function indiceSemanaSeguinte(
  indice: number,
  repetirDesde: number,
  totalSemanas: number,
): number {
  return indice + 1 < totalSemanas ? indice + 1 : primeiraSemanaRepetida(repetirDesde, totalSemanas)
}

/**
 * `inicioEm` para que a semana atual seja a de índice `indice` (0 = semana 1): a segunda-feira desta semana, menos
 * `indice` semanas (ADR-0035). Ex.: escolher a semana 3 numa quarta faz a próxima segunda ser a semana 4.
 */
export function inicioParaSemana(indice: number, agora: number = Date.now()): number {
  const data = inicioDaSemana(agora)
  // setDate (e não subtrair milissegundos) para não errar a hora na troca de horário de verão.
  data.setDate(data.getDate() - indice * 7)
  return data.getTime()
}
