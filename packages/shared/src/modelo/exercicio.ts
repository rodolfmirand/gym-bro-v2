import * as z from 'zod/mini'
import { ModalidadeAerobica } from './aerobico'
import { Equipamento, GrupoMuscular, ModoCarga } from './catalogos'
import { camposRegistro, Id } from './registro'

/**
 * Exercício da biblioteca ou criado pelo usuário (ADR-0007, ADR-0023).
 * Variação é um exercício com `variacaoDeId` apontando para o principal (ex.: supino pausado → supino reto):
 * tem músculos, equipamento e histórico próprios.
 */
export const Exercicio = z
  .object({
    ...camposRegistro,
    nome: z.string().check(z.trim(), z.minLength(1), z.maxLength(80)),
    variacaoDeId: z.nullable(Id),
    /** Modalidade do aeróbico (ADR-0068); `null` em exercício de musculação. */
    aerobico: z.nullable(ModalidadeAerobica),
    /** Pelo menos um na musculação; vazio no aeróbico. */
    musculosPrimarios: z.array(GrupoMuscular),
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
  .check(
    z.refine(
      (e) => (e.aerobico === null) === e.musculosPrimarios.length > 0,
      'Musculação precisa de um músculo principal; aeróbico não tem músculos.',
    ),
  )
export type Exercicio = z.infer<typeof Exercicio>
