import * as z from 'zod/mini'
import { ModoCarga, Rpe, TipoSerie } from './catalogos'
import { MetaAerobica } from './aerobico'
import { SeriePrescrita } from './programa'
import { camposRegistro, Id, Instante, Kg } from './registro'

/** Sessão de treino executada. Pode ser livre (sem programa) ou de um dia de um programa. */
export const Sessao = z.object({
  ...camposRegistro,
  programaId: z.nullable(Id),
  diaTreinoId: z.nullable(Id),
  iniciadaEm: Instante,
  /** `null` enquanto o treino está em andamento. */
  terminadaEm: z.nullable(Instante),
  deload: z.boolean(),
  /**
   * Treino planejado que não foi feito (ADR-0042): sem exercícios nem séries, com início e fim no dia planejado.
   */
  pulada: z.boolean(),
  /** Peso corporal do dia, opcional (base para DOTS/GL no futuro, ADR-0009). */
  pesoCorporalKg: z.nullable(Kg),
  notas: z.string().check(z.maxLength(1000)),
})
export type Sessao = z.infer<typeof Sessao>

/**
 * Exercício da sessão (ADR-0037): o plano do treino, copiado do dia da ficha ao começar. Depois da cópia, ficha e
 * sessão são independentes; adicionar, remover ou trocar exercícios no treino mexe só aqui, até o
 * usuário confirmar a mudança na ficha ao finalizar (ADR-0065).
 */
export const ExercicioSessao = z.object({
  ...camposRegistro,
  sessaoId: Id,
  exercicioId: Id,
  /** Exercício prescrito de origem; `null` em exercício adicionado na hora ou sessão livre. */
  exercicioPrescritoId: z.nullable(Id),
  ordem: z.int().check(z.gte(0)),
  grupoSuperset: z.nullable(z.string().check(z.minLength(1), z.maxLength(8))),
  /** Séries planejadas (cópia das da ficha); as feitas são `SerieExecutada`. */
  series: z.array(SeriePrescrita).check(z.maxLength(30)),
  /** Meta do aeróbico, copiada da ficha (ADR-0070); `null` se não há. */
  metaAerobica: z.nullable(MetaAerobica),
  descansoSegundos: z.int().check(z.gte(0), z.lte(1800)),
  modoCarga: ModoCarga,
  notas: z.string().check(z.maxLength(500)),
})
export type ExercicioSessao = z.infer<typeof ExercicioSessao>

/**
 * Série executada: um registro por série, para cada toque em "concluir série" ser uma escrita pequena.
 * Volume, tonelagem, e1RM e PRs são calculados a partir daqui, não guardados (ADR-0007).
 */
export const SerieExecutada = z.object({
  ...camposRegistro,
  sessaoId: Id,
  /** Exercício da sessão a que a série pertence (ADR-0037). */
  exercicioSessaoId: Id,
  exercicioId: Id,
  /** Exercício prescrito de origem; `null` em exercício adicionado na hora ou sessão livre. */
  exercicioPrescritoId: z.nullable(Id),
  /** Posição do exercício na sessão e da série dentro do exercício. */
  ordemExercicio: z.int().check(z.gte(0)),
  ordem: z.int().check(z.gte(0)),
  tipo: TipoSerie,
  /** Carga como digitada; o modo diz se é o total, de cada lado ou do lado que trabalha (ADR-0024). */
  cargaKg: Kg,
  modoCarga: ModoCarga,
  /** Em `unilateral`, reps de cada lado. */
  reps: z.int().check(z.gte(0), z.lte(100)),
  rpe: z.nullable(Rpe),
  rpeAlvo: z.nullable(Rpe),
  /** Nota da série (ADR-0039); `''` quando não há. */
  notas: z.string().check(z.maxLength(500)),
  concluidaEm: Instante,
})
export type SerieExecutada = z.infer<typeof SerieExecutada>
