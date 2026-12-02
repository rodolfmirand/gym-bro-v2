import * as z from 'zod/mini'
import { Equipamento, GrupoMuscular, ModoCarga } from './catalogos'
import { camposRegistro, Id } from './registro'

/**
 * Exercício da biblioteca ou criado pelo usuário (ADR-0007, ADR-0023).
 * Variação é um exercício com `variacaoDeId` apontando para o principal (ex.: supino pausado → supino reto):
 * tem músculos, equipamento e histórico próprios.
 */
export const Exercicio = z.object({
  ...camposRegistro,
  nome: z.string().check(z.trim(), z.minLength(1), z.maxLength(80)),
  variacaoDeId: z.nullable(Id),
  musculosPrimarios: z.array(GrupoMuscular).check(z.minLength(1)),
  musculosSecundarios: z.array(GrupoMuscular),
  equipamento: Equipamento,
  /** Modo de carga sugerido ao prescrever ou registrar (ex.: halteres → `por_lado`, ADR-0024). */
  modoCargaPadrao: ModoCarga,
  /** `biblioteca`: veio do seed (id `bib:<slug>`); `usuario`: criado no app. */
  origem: z.enum(['biblioteca', 'usuario']),
  /** Arquivado some da busca, mas continua no histórico e nas fichas antigas. */
  arquivado: z.boolean(),
  notas: z.string().check(z.maxLength(500)),
})
export type Exercicio = z.infer<typeof Exercicio>
