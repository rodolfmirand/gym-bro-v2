// Modelos de programa sugeridos (S2.5, ADR-0032): dados do app, não do banco. "Usar modelo" cria uma cópia comum.
import type { DiaSemana, RegraProgressao, SeriePrescrita } from '@gymbro/shared'

/** Todo modelo tem 4 semanas; a 4ª é de deload (ADR-0032). */
export const SEMANAS_MODELO = 4
const DELOAD = SEMANAS_MODELO - 1

export type ExercicioModelo = {
  exercicioId: string
  /** Séries de cada semana (0 = semana 1). */
  series: (semana: number) => SeriePrescrita[]
  descansoSegundos: number
  regraProgressao: RegraProgressao
}

export type DiaModelo = { nome: string; diaSemana: DiaSemana; exercicios: ExercicioModelo[] }

export type Modelo = {
  slug: string
  nome: string
  /** Uma frase sobre para quem é o modelo. */
  objetivo: string
  /** Texto que vai para a descrição do programa criado. */
  descricao: string
  dias: DiaModelo[]
  /** Usa % do 1RM: as cargas em kg dependem do 1RM estimado (Sprint 4). */
  usaPercentual: boolean
}

const serie = (
  repsMin: number,
  repsMax: number,
  extra: Partial<SeriePrescrita> = {},
): SeriePrescrita => ({
  tipo: 'trabalho',
  repsMin,
  repsMax,
  cargaKg: null,
  rpeAlvo: null,
  percentual1RM: null,
  ...extra,
})

const repetir = (n: number, s: SeriePrescrita) => Array.from({ length: n }, () => ({ ...s }))

/** Hipertrofia em progressão dupla: semanas 1 a 3 iguais; no deload, metade das séries (ADR-0032). */
function hip(
  slug: string,
  n: number,
  min: number,
  max: number,
  descansoSegundos = 90,
): ExercicioModelo {
  return {
    exercicioId: `bib:${slug}`,
    series: (semana) => repetir(semana === DELOAD ? Math.ceil(n / 2) : n, serie(min, max)),
    descansoSegundos,
    regraProgressao: 'dupla',
  }
}

/** Composto de hipertrofia: 2 min de descanso. */
const comp = (slug: string, n: number, min: number, max: number) => hip(slug, n, min, max, 120)

/** Isolador: 60 s de descanso. */
const iso = (slug: string, n: number, min: number, max: number) => hip(slug, n, min, max, 60)

/**
 * Levantamento de força em % do 1RM (ADR-0032): 4 × 5 a 75%, 4 × 4 a 80%, 4 × 3 a 85% e deload 3 × 5 a 60%.
 * `menos` tira séries de todas as semanas (o terra usa 1).
 */
function forca(slug: string, menos = 0): ExercicioModelo {
  const onda: [number, number, number][] = [
    [4, 5, 75],
    [4, 4, 80],
    [4, 3, 85],
    [3, 5, 60],
  ]
  return {
    exercicioId: `bib:${slug}`,
    series: (semana) => {
      const [n, reps, pct] = onda[semana] ?? onda[0]!
      return repetir(Math.max(1, n - menos), serie(reps, reps, { percentual1RM: pct }))
    },
    descansoSegundos: 180,
    regraProgressao: 'percentual',
  }
}

export const modelos: Modelo[] = [
  {
    slug: 'hipertrofia-ppl',
    nome: 'Hipertrofia · Push/Pull/Legs',
    objetivo: 'Ganho de massa treinando cada músculo duas vezes por semana.',
    descricao:
      'Modelo do Gymceratops: empurrar, puxar e pernas duas vezes por semana, de segunda a sábado. Progressão dupla: ao bater o topo da faixa em todas as séries, suba a carga. 4ª semana de deload.',
    usaPercentual: false,
    dias: [
      {
        nome: 'Push A',
        diaSemana: 'seg',
        exercicios: [
          comp('supino-reto', 4, 6, 10),
          comp('supino-inclinado-halteres', 3, 8, 12),
          comp('desenvolvimento-halteres', 3, 8, 12),
          iso('elevacao-lateral', 3, 12, 15),
          iso('triceps-corda', 3, 10, 15),
          iso('triceps-frances', 2, 10, 15),
        ],
      },
      {
        nome: 'Pull A',
        diaSemana: 'ter',
        exercicios: [
          comp('remada-curvada', 4, 6, 10),
          comp('puxada-frente', 3, 8, 12),
          comp('remada-baixa', 3, 8, 12),
          iso('face-pull', 3, 12, 15),
          iso('rosca-direta', 3, 8, 12),
          iso('rosca-martelo', 2, 10, 15),
        ],
      },
      {
        nome: 'Legs A',
        diaSemana: 'qua',
        exercicios: [
          hip('agachamento', 4, 6, 10, 150),
          comp('terra-romeno', 3, 8, 10),
          comp('leg-press', 3, 10, 15),
          iso('cadeira-flexora', 3, 10, 15),
          iso('panturrilha-em-pe', 4, 10, 15),
          iso('abdominal-polia', 3, 10, 15),
        ],
      },
      {
        nome: 'Push B',
        diaSemana: 'qui',
        exercicios: [
          comp('supino-inclinado', 4, 6, 10),
          comp('supino-reto-halteres', 3, 8, 12),
          comp('desenvolvimento-maquina', 3, 8, 12),
          iso('crossover', 3, 12, 15),
          iso('elevacao-lateral-polia', 3, 12, 15),
          iso('triceps-testa', 3, 8, 12),
        ],
      },
      {
        nome: 'Pull B',
        diaSemana: 'sex',
        exercicios: [
          comp('remada-unilateral', 3, 8, 12),
          comp('puxada-triangulo', 3, 8, 12),
          comp('remada-maquina', 3, 8, 12),
          iso('crucifixo-inverso', 3, 12, 15),
          iso('rosca-inclinada', 3, 8, 12),
          iso('rosca-polia', 2, 10, 15),
        ],
      },
      {
        nome: 'Legs B',
        diaSemana: 'sab',
        exercicios: [
          hip('hack-squat', 4, 8, 12, 150),
          comp('stiff', 3, 8, 10),
          comp('agachamento-bulgaro', 3, 8, 12),
          iso('cadeira-extensora', 3, 12, 15),
          iso('mesa-flexora', 3, 10, 15),
          iso('panturrilha-sentado', 4, 12, 15),
        ],
      },
    ],
  },
  {
    slug: 'hipertrofia-upper-lower',
    nome: 'Hipertrofia · Upper/Lower',
    objetivo: 'Massa com 4 treinos por semana: superior e inferior duas vezes cada.',
    descricao:
      'Modelo do Gymceratops: superior e inferior alternados, segunda, terça, quinta e sexta. Progressão dupla. 4ª semana de deload.',
    usaPercentual: false,
    dias: [
      {
        nome: 'Upper A',
        diaSemana: 'seg',
        exercicios: [
          comp('supino-reto', 4, 6, 8),
          comp('remada-curvada', 4, 6, 8),
          comp('desenvolvimento-halteres', 3, 8, 12),
          comp('puxada-frente', 3, 8, 12),
          iso('rosca-direta', 2, 10, 12),
          iso('triceps-polia', 2, 10, 12),
        ],
      },
      {
        nome: 'Lower A',
        diaSemana: 'ter',
        exercicios: [
          hip('agachamento', 4, 6, 8, 150),
          comp('terra-romeno', 3, 8, 10),
          comp('leg-press', 3, 10, 12),
          iso('mesa-flexora', 3, 10, 12),
          iso('panturrilha-em-pe', 4, 10, 15),
        ],
      },
      {
        nome: 'Upper B',
        diaSemana: 'qui',
        exercicios: [
          comp('supino-inclinado-halteres', 3, 8, 12),
          comp('barra-fixa', 3, 6, 10),
          comp('remada-baixa', 3, 8, 12),
          iso('elevacao-lateral', 3, 12, 15),
          iso('rosca-martelo', 2, 10, 12),
          iso('triceps-testa', 2, 10, 12),
        ],
      },
      {
        nome: 'Lower B',
        diaSemana: 'sex',
        exercicios: [
          hip('levantamento-terra', 3, 5, 6, 180),
          comp('agachamento-bulgaro', 3, 8, 12),
          iso('cadeira-extensora', 3, 12, 15),
          iso('cadeira-flexora', 3, 10, 15),
          iso('panturrilha-sentado', 4, 12, 15),
        ],
      },
    ],
  },
  {
    slug: 'forca-tres-levantamentos',
    nome: 'Força · Agachamento, supino e terra',
    objetivo: 'Mais força nos três levantamentos, com ondulação de carga por semana.',
    descricao:
      'Modelo do Gymceratops: três dias (segunda, quarta e sexta). Principais em % do 1RM: 75%, 80% e 85%, e 60% no deload da 4ª semana. Assistência em progressão dupla.',
    usaPercentual: true,
    dias: [
      {
        nome: 'Agachamento e supino',
        diaSemana: 'seg',
        exercicios: [
          forca('agachamento'),
          forca('supino-reto'),
          comp('remada-curvada', 3, 6, 8),
          iso('abdominal-polia', 3, 10, 15),
        ],
      },
      {
        nome: 'Terra e desenvolvimento',
        diaSemana: 'qua',
        exercicios: [
          forca('levantamento-terra', 1),
          comp('desenvolvimento-militar', 3, 5, 8),
          comp('barra-fixa', 3, 6, 10),
          iso('face-pull', 3, 12, 15),
        ],
      },
      {
        nome: 'Supino pausado e assistência',
        diaSemana: 'sex',
        exercicios: [
          forca('supino-pausado'),
          comp('terra-romeno', 3, 6, 8),
          comp('remada-unilateral', 3, 8, 12),
          iso('triceps-testa', 3, 8, 12),
        ],
      },
    ],
  },
  {
    slug: 'powerbuilding-seg-sab',
    nome: 'Powerbuilding · Segunda a sábado',
    objetivo: 'Força nos três levantamentos e volume de hipertrofia, alternando os dias.',
    descricao:
      'Modelo do Gymceratops: segunda, quarta e sexta de força (agachamento, supino e terra em % do 1RM); terça, quinta e sábado de hipertrofia em progressão dupla. 4ª semana de deload.',
    usaPercentual: true,
    dias: [
      {
        nome: 'Força · Inferior',
        diaSemana: 'seg',
        exercicios: [
          forca('agachamento'),
          comp('terra-romeno', 3, 6, 8),
          comp('leg-press', 3, 10, 12),
          iso('panturrilha-em-pe', 4, 10, 15),
        ],
      },
      {
        nome: 'Hipertrofia · Superior',
        diaSemana: 'ter',
        exercicios: [
          comp('supino-inclinado-halteres', 3, 8, 12),
          comp('puxada-frente', 3, 8, 12),
          comp('desenvolvimento-halteres', 3, 8, 12),
          comp('remada-baixa', 3, 8, 12),
          iso('elevacao-lateral', 3, 12, 15),
        ],
      },
      {
        nome: 'Força · Superior',
        diaSemana: 'qua',
        exercicios: [
          forca('supino-reto'),
          comp('remada-curvada', 4, 5, 8),
          comp('desenvolvimento-militar', 3, 5, 8),
          iso('triceps-testa', 3, 8, 12),
        ],
      },
      {
        nome: 'Hipertrofia · Inferior',
        diaSemana: 'qui',
        exercicios: [
          hip('hack-squat', 3, 8, 12, 150),
          comp('stiff', 3, 8, 10),
          comp('agachamento-bulgaro', 3, 8, 12),
          iso('cadeira-extensora', 3, 12, 15),
          iso('mesa-flexora', 3, 10, 15),
          iso('panturrilha-sentado', 3, 12, 15),
        ],
      },
      {
        nome: 'Força · Terra',
        diaSemana: 'sex',
        exercicios: [
          forca('levantamento-terra', 1),
          comp('barra-fixa', 3, 6, 10),
          comp('remada-unilateral', 3, 8, 12),
          iso('face-pull', 3, 12, 15),
        ],
      },
      {
        nome: 'Hipertrofia · Ombros e braços',
        diaSemana: 'sab',
        exercicios: [
          iso('elevacao-lateral-polia', 3, 12, 15),
          iso('crucifixo-inverso', 3, 12, 15),
          iso('rosca-direta', 3, 8, 12),
          iso('triceps-corda', 3, 10, 15),
          iso('rosca-martelo', 3, 10, 12),
          iso('triceps-frances', 3, 10, 15),
          iso('abdominal-polia', 3, 10, 15),
        ],
      },
    ],
  },
]

export const modeloPorSlug = (slug: string | undefined) => modelos.find((m) => m.slug === slug)

/** "6 dias por semana · 4 semanas · deload na 4ª". */
export function resumoModelo(m: Modelo): string {
  const dias = m.dias.length === 1 ? '1 dia' : `${m.dias.length} dias`
  return `${dias} por semana · ${SEMANAS_MODELO} semanas · deload na ${SEMANAS_MODELO}ª`
}
