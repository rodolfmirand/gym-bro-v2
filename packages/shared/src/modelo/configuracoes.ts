import * as z from 'zod/mini'
import { GrupoMuscular } from './catalogos'
import { camposRegistro, Kg } from './registro'

/** Id fixo do registro único de configurações (sincroniza como qualquer registro). */
export const ID_CONFIGURACOES = 'configuracoes'

export const Anilha = z.object({
  pesoKg: z.number().check(z.gt(0), z.lte(50)),
  /** Quantidade total de anilhas desse peso (não de pares). */
  quantidade: z.int().check(z.gte(0), z.lte(40)),
})
export type Anilha = z.infer<typeof Anilha>

/** Configurações do usuário: equipamento, descanso padrão e metas de volume (ADR-0007). */
export const Configuracoes = z.object({
  ...camposRegistro,
  id: z.literal(ID_CONFIGURACOES),
  pesoBarraKg: Kg,
  anilhas: z.array(Anilha).check(z.maxLength(20)),
  descansoPadraoSegundos: z.int().check(z.gte(0), z.lte(1800)),
  /** Meta de séries semanais por grupo muscular; grupos sem meta ficam de fora. */
  metasSeriesSemanais: z.partialRecord(GrupoMuscular, z.int().check(z.gte(0), z.lte(60))),
})
export type Configuracoes = z.infer<typeof Configuracoes>

/** Valores iniciais: barra de 20 kg e um jogo comum de anilhas de academia. */
export const configuracoesPadrao: Omit<
  Configuracoes,
  'createdAt' | 'updatedAt' | 'deletedAt' | 'deviceId'
> = {
  id: ID_CONFIGURACOES,
  pesoBarraKg: 20,
  anilhas: [
    { pesoKg: 25, quantidade: 8 },
    { pesoKg: 20, quantidade: 4 },
    { pesoKg: 15, quantidade: 4 },
    { pesoKg: 10, quantidade: 4 },
    { pesoKg: 5, quantidade: 4 },
    { pesoKg: 2.5, quantidade: 4 },
    { pesoKg: 1.25, quantidade: 4 },
  ],
  descansoPadraoSegundos: 120,
  metasSeriesSemanais: {},
}
