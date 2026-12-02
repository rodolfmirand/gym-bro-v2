import * as z from 'zod/mini'
import { ModoCarga, RegraProgressao, Rpe, TipoSerie } from './catalogos'
import { camposRegistro, Id, Kg } from './registro'

/** Programa de treino (o que a aba Fichas lista). Só um fica ativo por vez (ADR-0023). */
export const Programa = z.object({
  ...camposRegistro,
  nome: z.string().check(z.trim(), z.minLength(1), z.maxLength(80)),
  descricao: z.string().check(z.maxLength(500)),
  ativo: z.boolean(),
  /** Semanas do mesociclo; `null` quando o programa não tem duração fixa. */
  semanasMesociclo: z.nullable(z.int().check(z.gte(1), z.lte(52))),
  /** Deload programado a cada N semanas (ADR-0007); `null` sem deload programado. */
  deloadACadaSemanas: z.nullable(z.int().check(z.gte(2), z.lte(52))),
  /** Modelo sugerido que deu origem ao programa, se houver (ex.: `modelo:5-3-1`). */
  modeloOrigem: z.nullable(z.string().check(z.maxLength(64))),
})
export type Programa = z.infer<typeof Programa>

/** Dia de treino de um programa (ex.: "Treino A — Peito e tríceps"), na ordem de rodízio. */
export const DiaTreino = z.object({
  ...camposRegistro,
  programaId: Id,
  nome: z.string().check(z.trim(), z.minLength(1), z.maxLength(80)),
  ordem: z.int().check(z.gte(0)),
})
export type DiaTreino = z.infer<typeof DiaTreino>

/**
 * Série prescrita, dentro do exercício prescrito. A prescrição é configurável (ADR-0007): combine faixa de
 * reps com carga fixa, RPE alvo ou % do 1RM; o que não se aplica fica `null`.
 */
export const SeriePrescrita = z.object({
  tipo: TipoSerie,
  repsMin: z.int().check(z.gte(1), z.lte(100)),
  /** Igual a `repsMin` para reps fixas; maior para faixa (ex.: 8–12). */
  repsMax: z.int().check(z.gte(1), z.lte(100)),
  cargaKg: z.nullable(Kg),
  rpeAlvo: z.nullable(Rpe),
  /** % do 1RM, de 30 a 110. */
  percentual1RM: z.nullable(z.number().check(z.gte(30), z.lte(110))),
})
export type SeriePrescrita = z.infer<typeof SeriePrescrita>

/** Exercício dentro de um dia de treino, com as séries prescritas. */
export const ExercicioPrescrito = z.object({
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
  series: z.array(SeriePrescrita).check(z.minLength(1), z.maxLength(30)),
  notas: z.string().check(z.maxLength(500)),
})
export type ExercicioPrescrito = z.infer<typeof ExercicioPrescrito>
