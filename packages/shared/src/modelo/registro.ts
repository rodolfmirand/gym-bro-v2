// Campos comuns a todo registro sincronizável (ADR-0005, ADR-0023).
import * as z from 'zod/mini'

/**
 * Identificador de registro. Registros criados no aparelho usam UUID v7 (`novoId`); os exercícios da
 * biblioteca usam ids fixos `bib:<slug>`, iguais em todos os aparelhos.
 */
export const Id = z.string().check(z.minLength(1), z.maxLength(64))
export type Id = z.infer<typeof Id>

/** Instante em milissegundos desde 1970 (UTC), como `Date.now()`. */
export const Instante = z.int().check(z.gte(0))
export type Instante = z.infer<typeof Instante>

/** Carga em kg. Só kg no app (ADR-0007). */
export const Kg = z.number().check(z.gte(0), z.lte(1000))

/**
 * Campos de controle presentes em todo registro:
 * - `updatedAt` + `deviceId` decidem conflitos (última escrita vence, ADR-0005);
 * - `deletedAt` marca a exclusão (soft delete), para a exclusão também sincronizar.
 */
export const camposRegistro = {
  id: Id,
  createdAt: Instante,
  updatedAt: Instante,
  deletedAt: z.nullable(Instante),
  deviceId: z.string().check(z.minLength(1), z.maxLength(64)),
}

export type CamposRegistro = z.infer<z.ZodMiniObject<typeof camposRegistro>>
