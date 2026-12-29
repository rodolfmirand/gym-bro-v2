// Exercícios aeróbicos (ADR-0068): a modalidade diz quais dados fazem sentido; o feito fica em tabela própria.
import * as z from 'zod/mini'
import { camposRegistro, Id, Instante } from './registro'

export const ModalidadeAerobica = z.enum([
  'corrida',
  'caminhada',
  'esteira',
  'bicicleta',
  'ciclismo',
  'eliptico',
  'escada',
  'remo',
  'natacao',
  'corda',
  'outro',
])
export type ModalidadeAerobica = z.infer<typeof ModalidadeAerobica>

export const rotuloModalidade: Record<ModalidadeAerobica, string> = {
  corrida: 'Corrida',
  caminhada: 'Caminhada',
  esteira: 'Esteira',
  bicicleta: 'Bicicleta ergométrica',
  ciclismo: 'Ciclismo',
  eliptico: 'Elíptico',
  escada: 'Escada',
  remo: 'Remo',
  natacao: 'Natação',
  corda: 'Corda',
  outro: 'Outro',
}

/** Como o ritmo é mostrado: tempo por distância ou velocidade. */
export type UnidadeRitmo = 'min_km' | 'km_h' | 'min_500m' | 'min_100m'

export type CamposModalidade = {
  distancia: boolean
  /** `null` = sem ritmo. */
  ritmo: UnidadeRitmo | null
  inclinacao: boolean
  nivel: boolean
  andares: boolean
}

const campos = (c: Partial<CamposModalidade>): CamposModalidade => ({
  distancia: false,
  ritmo: null,
  inclinacao: false,
  nivel: false,
  andares: false,
  ...c,
})

/** Dados que cada modalidade pede, além dos comuns (duração, esforço, FC, calorias, intervalos e nota). */
export const camposDaModalidade: Record<ModalidadeAerobica, CamposModalidade> = {
  corrida: campos({ distancia: true, ritmo: 'min_km' }),
  caminhada: campos({ distancia: true, ritmo: 'min_km' }),
  esteira: campos({ distancia: true, ritmo: 'min_km', inclinacao: true }),
  bicicleta: campos({ distancia: true, ritmo: 'km_h', nivel: true }),
  ciclismo: campos({ distancia: true, ritmo: 'km_h' }),
  eliptico: campos({ distancia: true, ritmo: 'km_h', nivel: true }),
  escada: campos({ nivel: true, andares: true }),
  remo: campos({ distancia: true, ritmo: 'min_500m', nivel: true }),
  natacao: campos({ distancia: true, ritmo: 'min_100m' }),
  corda: campos({}),
  outro: campos({ distancia: true, ritmo: 'min_km' }),
}

const Segundos = z.int().check(z.gte(1), z.lte(86_400))
const Metros = z.int().check(z.gte(1), z.lte(1_000_000))
/** Percepção de esforço, de 1 a 10. */
const Esforco = z.int().check(z.gte(1), z.lte(10))
const Batimentos = z.int().check(z.gte(30), z.lte(250))

export const Intervalos = z.object({
  tiros: z.int().check(z.gte(1), z.lte(100)),
  forteSegundos: z.int().check(z.gte(1), z.lte(3600)),
  /** 0 = sem descanso entre os tiros. */
  leveSegundos: z.int().check(z.gte(0), z.lte(3600)),
})
export type Intervalos = z.infer<typeof Intervalos>

/** O que se planeja de um aeróbico na ficha (ADR-0070). Tudo é opcional; `null` = sem meta naquele dado. */
export const MetaAerobica = z.object({
  duracaoSegundos: z.nullable(Segundos),
  distanciaMetros: z.nullable(Metros),
  esforco: z.nullable(Esforco),
  intervalos: z.nullable(Intervalos),
})
export type MetaAerobica = z.infer<typeof MetaAerobica>

/** Meta de um aeróbico recém-posto na ficha. */
export const META_INICIAL: MetaAerobica = {
  duracaoSegundos: 30 * 60,
  distanciaMetros: null,
  esforco: null,
  intervalos: null,
}

/** Aeróbico feito: um por exercício da sessão. Só a duração é obrigatória; `null` = não informado. */
export const AerobicoExecutado = z
  .object({
    ...camposRegistro,
    sessaoId: Id,
    exercicioSessaoId: Id,
    exercicioId: Id,
    duracaoSegundos: Segundos,
    distanciaMetros: z.nullable(Metros),
    esforco: z.nullable(Esforco),
    inclinacaoPercentual: z.nullable(z.number().check(z.gte(0), z.lte(40))),
    nivel: z.nullable(z.number().check(z.gte(0), z.lte(100))),
    andares: z.nullable(z.int().check(z.gte(1), z.lte(5000))),
    fcMedia: z.nullable(Batimentos),
    fcMaxima: z.nullable(Batimentos),
    /** Copiadas do aparelho; o app não estima. */
    calorias: z.nullable(z.int().check(z.gte(1), z.lte(20_000))),
    intervalos: z.nullable(Intervalos),
    notas: z.string().check(z.maxLength(500)),
    concluidaEm: Instante,
  })
  .check(
    z.refine(
      (a) => a.fcMedia === null || a.fcMaxima === null || a.fcMedia <= a.fcMaxima,
      'A FC média não pode passar da máxima.',
    ),
  )
export type AerobicoExecutado = z.infer<typeof AerobicoExecutado>
