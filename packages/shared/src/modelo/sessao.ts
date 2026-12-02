import * as z from 'zod/mini'
import { ModoCarga, Rpe, TipoSerie } from './catalogos'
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
  /** Peso corporal do dia, opcional (base para DOTS/GL no futuro, ADR-0009). */
  pesoCorporalKg: z.nullable(Kg),
  notas: z.string().check(z.maxLength(1000)),
})
export type Sessao = z.infer<typeof Sessao>

/**
 * Série executada: um registro por série, para cada toque em "concluir série" ser uma escrita pequena.
 * Volume, tonelagem, e1RM e PRs são calculados a partir daqui, não guardados (ADR-0007).
 */
export const SerieExecutada = z.object({
  ...camposRegistro,
  sessaoId: Id,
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
  concluidaEm: Instante,
})
export type SerieExecutada = z.infer<typeof SerieExecutada>
