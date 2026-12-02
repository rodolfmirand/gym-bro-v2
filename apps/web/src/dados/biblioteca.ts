// Biblioteca de exercícios pré-cadastrada (S1.3, ADR-0007, ADR-0023, ADR-0024).
// Ids fixos `bib:<slug>`: iguais em todo aparelho. Não mude um slug publicado; para tirar um exercício,
// marque-o como arquivado numa versão nova do seed.
import type { Equipamento, GrupoMuscular, ModoCarga } from '@gymbro/shared'

export interface ItemBiblioteca {
  slug: string
  nome: string
  equipamento: Equipamento
  primarios: GrupoMuscular[]
  secundarios: GrupoMuscular[]
  /** Slug do exercício principal, quando este é uma variação dele. */
  variacaoDe: string | null
  modoCarga: ModoCarga
}

type Extras = { variacaoDe?: string; modo?: ModoCarga }

/** Halteres são registrados por lado por padrão; o resto, pelo total (ADR-0024). */
function ex(
  slug: string,
  nome: string,
  equipamento: Equipamento,
  primarios: GrupoMuscular[],
  secundarios: GrupoMuscular[] = [],
  extras: Extras = {},
): ItemBiblioteca {
  return {
    slug,
    nome,
    equipamento,
    primarios,
    secundarios,
    variacaoDe: extras.variacaoDe ?? null,
    modoCarga: extras.modo ?? (equipamento === 'halteres' ? 'por_lado' : 'total'),
  }
}

export const biblioteca: ItemBiblioteca[] = [
  // ── Peito ──────────────────────────────────────────────────────────────
  ex('supino-reto', 'Supino reto', 'barra', ['peito'], ['triceps', 'deltoide_anterior']),
  ex('supino-pausado', 'Supino com pausa', 'barra', ['peito'], ['triceps', 'deltoide_anterior'], {
    variacaoDe: 'supino-reto',
  }),
  ex(
    'supino-pegada-fechada',
    'Supino pegada fechada',
    'barra',
    ['triceps', 'peito'],
    ['deltoide_anterior'],
    {
      variacaoDe: 'supino-reto',
    },
  ),
  ex(
    'supino-larsen',
    'Supino Larsen (pés elevados)',
    'barra',
    ['peito'],
    ['triceps', 'deltoide_anterior'],
    {
      variacaoDe: 'supino-reto',
    },
  ),
  ex(
    'supino-reto-halteres',
    'Supino reto com halteres',
    'halteres',
    ['peito'],
    ['triceps', 'deltoide_anterior'],
    {
      variacaoDe: 'supino-reto',
    },
  ),
  ex(
    'supino-maquina',
    'Supino na máquina',
    'maquina',
    ['peito'],
    ['triceps', 'deltoide_anterior'],
    {
      variacaoDe: 'supino-reto',
    },
  ),
  ex('supino-inclinado', 'Supino inclinado', 'barra', ['peito'], ['deltoide_anterior', 'triceps']),
  ex(
    'supino-inclinado-halteres',
    'Supino inclinado com halteres',
    'halteres',
    ['peito'],
    ['deltoide_anterior', 'triceps'],
    {
      variacaoDe: 'supino-inclinado',
    },
  ),
  ex(
    'supino-inclinado-smith',
    'Supino inclinado no smith',
    'smith',
    ['peito'],
    ['deltoide_anterior', 'triceps'],
    {
      variacaoDe: 'supino-inclinado',
    },
  ),
  ex('supino-declinado', 'Supino declinado', 'barra', ['peito'], ['triceps']),
  ex('crucifixo-halteres', 'Crucifixo com halteres', 'halteres', ['peito'], ['deltoide_anterior']),
  ex('voador', 'Voador (peck deck)', 'maquina', ['peito'], ['deltoide_anterior']),
  ex('crossover', 'Crossover na polia', 'polia', ['peito'], ['deltoide_anterior']),
  ex(
    'flexao',
    'Flexão de braço',
    'peso_corporal',
    ['peito'],
    ['triceps', 'deltoide_anterior', 'abdomen'],
  ),
  ex(
    'mergulho-paralelas',
    'Mergulho nas paralelas',
    'peso_corporal',
    ['peito', 'triceps'],
    ['deltoide_anterior'],
  ),

  // ── Costas ─────────────────────────────────────────────────────────────
  ex('barra-fixa', 'Barra fixa (pronada)', 'peso_corporal', ['costas'], ['biceps', 'antebracos']),
  ex(
    'barra-fixa-supinada',
    'Barra fixa supinada',
    'peso_corporal',
    ['costas', 'biceps'],
    ['antebracos'],
    {
      variacaoDe: 'barra-fixa',
    },
  ),
  ex('puxada-frente', 'Puxada frente', 'polia', ['costas'], ['biceps']),
  ex('puxada-triangulo', 'Puxada com triângulo', 'polia', ['costas'], ['biceps'], {
    variacaoDe: 'puxada-frente',
  }),
  ex(
    'remada-curvada',
    'Remada curvada',
    'barra',
    ['costas'],
    ['deltoide_posterior', 'biceps', 'lombar'],
  ),
  ex(
    'remada-pendlay',
    'Remada Pendlay',
    'barra',
    ['costas'],
    ['deltoide_posterior', 'biceps', 'lombar'],
    {
      variacaoDe: 'remada-curvada',
    },
  ),
  ex(
    'remada-unilateral',
    'Remada unilateral com halter (serrote)',
    'halteres',
    ['costas'],
    ['deltoide_posterior', 'biceps'],
    {
      modo: 'unilateral',
    },
  ),
  ex('remada-baixa', 'Remada baixa sentado', 'polia', ['costas'], ['deltoide_posterior', 'biceps']),
  ex(
    'remada-cavalinho',
    'Remada cavalinho',
    'barra',
    ['costas'],
    ['deltoide_posterior', 'biceps', 'lombar'],
  ),
  ex(
    'remada-maquina',
    'Remada na máquina',
    'maquina',
    ['costas'],
    ['deltoide_posterior', 'biceps'],
  ),
  ex(
    'pulldown-bracos-estendidos',
    'Pulldown com braços estendidos',
    'polia',
    ['costas'],
    ['triceps'],
  ),
  ex('encolhimento', 'Encolhimento com barra', 'barra', ['trapezio'], ['antebracos']),
  ex(
    'encolhimento-halteres',
    'Encolhimento com halteres',
    'halteres',
    ['trapezio'],
    ['antebracos'],
    {
      variacaoDe: 'encolhimento',
    },
  ),
  ex(
    'extensao-lombar',
    'Extensão lombar (banco romano)',
    'peso_corporal',
    ['lombar'],
    ['gluteos', 'posteriores_coxa'],
  ),

  // ── Levantamento terra ─────────────────────────────────────────────────
  ex(
    'levantamento-terra',
    'Levantamento terra',
    'barra',
    ['gluteos', 'posteriores_coxa', 'lombar'],
    ['quadriceps', 'costas', 'trapezio', 'antebracos'],
  ),
  ex(
    'terra-sumo',
    'Levantamento terra sumô',
    'barra',
    ['gluteos', 'quadriceps', 'adutores'],
    ['posteriores_coxa', 'lombar', 'trapezio', 'antebracos'],
    {
      variacaoDe: 'levantamento-terra',
    },
  ),
  ex(
    'terra-pausado',
    'Terra com pausa',
    'barra',
    ['gluteos', 'posteriores_coxa', 'lombar'],
    ['quadriceps', 'costas', 'trapezio', 'antebracos'],
    {
      variacaoDe: 'levantamento-terra',
    },
  ),
  ex(
    'terra-deficit',
    'Terra com déficit',
    'barra',
    ['gluteos', 'posteriores_coxa', 'lombar'],
    ['quadriceps', 'costas', 'trapezio', 'antebracos'],
    {
      variacaoDe: 'levantamento-terra',
    },
  ),
  ex(
    'terra-bloco',
    'Terra no bloco (rack pull)',
    'barra',
    ['gluteos', 'lombar', 'trapezio'],
    ['posteriores_coxa', 'costas', 'antebracos'],
    {
      variacaoDe: 'levantamento-terra',
    },
  ),
  ex(
    'terra-romeno',
    'Terra romeno',
    'barra',
    ['posteriores_coxa', 'gluteos'],
    ['lombar', 'antebracos'],
    {
      variacaoDe: 'levantamento-terra',
    },
  ),
  ex('stiff', 'Stiff', 'barra', ['posteriores_coxa', 'gluteos'], ['lombar', 'antebracos'], {
    variacaoDe: 'levantamento-terra',
  }),

  // ── Ombros ─────────────────────────────────────────────────────────────
  ex(
    'desenvolvimento-militar',
    'Desenvolvimento militar',
    'barra',
    ['deltoide_anterior'],
    ['deltoide_lateral', 'triceps', 'trapezio'],
  ),
  ex(
    'desenvolvimento-halteres',
    'Desenvolvimento com halteres',
    'halteres',
    ['deltoide_anterior'],
    ['deltoide_lateral', 'triceps'],
    {
      variacaoDe: 'desenvolvimento-militar',
    },
  ),
  ex(
    'desenvolvimento-arnold',
    'Desenvolvimento Arnold',
    'halteres',
    ['deltoide_anterior'],
    ['deltoide_lateral', 'triceps'],
    {
      variacaoDe: 'desenvolvimento-militar',
    },
  ),
  ex(
    'desenvolvimento-maquina',
    'Desenvolvimento na máquina',
    'maquina',
    ['deltoide_anterior'],
    ['deltoide_lateral', 'triceps'],
    {
      variacaoDe: 'desenvolvimento-militar',
    },
  ),
  ex('elevacao-lateral', 'Elevação lateral', 'halteres', ['deltoide_lateral'], ['trapezio']),
  ex('elevacao-lateral-polia', 'Elevação lateral na polia', 'polia', ['deltoide_lateral'], [], {
    variacaoDe: 'elevacao-lateral',
    modo: 'unilateral',
  }),
  ex('elevacao-frontal', 'Elevação frontal', 'halteres', ['deltoide_anterior']),
  ex(
    'crucifixo-inverso',
    'Crucifixo inverso',
    'halteres',
    ['deltoide_posterior'],
    ['trapezio', 'costas'],
  ),
  ex('voador-invertido', 'Voador invertido', 'maquina', ['deltoide_posterior'], ['trapezio'], {
    variacaoDe: 'crucifixo-inverso',
  }),
  ex('face-pull', 'Face pull', 'polia', ['deltoide_posterior'], ['trapezio']),
  ex('remada-alta', 'Remada alta', 'barra', ['deltoide_lateral', 'trapezio'], ['biceps']),

  // ── Bíceps ─────────────────────────────────────────────────────────────
  ex('rosca-direta', 'Rosca direta', 'barra', ['biceps'], ['antebracos']),
  ex('rosca-direta-barra-w', 'Rosca direta com barra W', 'barra_ez', ['biceps'], ['antebracos'], {
    variacaoDe: 'rosca-direta',
  }),
  ex('rosca-alternada', 'Rosca alternada', 'halteres', ['biceps'], ['antebracos'], {
    variacaoDe: 'rosca-direta',
    modo: 'unilateral',
  }),
  ex('rosca-inclinada', 'Rosca inclinada com halteres', 'halteres', ['biceps'], [], {
    variacaoDe: 'rosca-direta',
  }),
  ex('rosca-martelo', 'Rosca martelo', 'halteres', ['biceps', 'antebracos']),
  ex('rosca-scott', 'Rosca Scott', 'barra_ez', ['biceps']),
  ex('rosca-concentrada', 'Rosca concentrada', 'halteres', ['biceps'], [], { modo: 'unilateral' }),
  ex('rosca-polia', 'Rosca na polia', 'polia', ['biceps'], ['antebracos']),

  // ── Tríceps ────────────────────────────────────────────────────────────
  ex('triceps-polia', 'Tríceps na polia', 'polia', ['triceps']),
  ex('triceps-corda', 'Tríceps na polia com corda', 'polia', ['triceps'], [], {
    variacaoDe: 'triceps-polia',
  }),
  ex('triceps-testa', 'Tríceps testa', 'barra_ez', ['triceps']),
  ex('triceps-frances', 'Tríceps francês', 'halteres', ['triceps'], [], { modo: 'total' }),
  ex('triceps-coice', 'Tríceps coice', 'halteres', ['triceps'], [], { modo: 'unilateral' }),
  ex(
    'mergulho-banco',
    'Mergulho no banco',
    'peso_corporal',
    ['triceps'],
    ['peito', 'deltoide_anterior'],
  ),

  // ── Antebraços ─────────────────────────────────────────────────────────
  ex('rosca-punho', 'Rosca de punho', 'barra', ['antebracos']),
  ex('rosca-inversa', 'Rosca inversa', 'barra', ['antebracos'], ['biceps']),
  ex(
    'caminhada-fazendeiro',
    'Caminhada do fazendeiro',
    'halteres',
    ['antebracos', 'trapezio'],
    ['abdomen'],
  ),

  // ── Agachamento e quadríceps ───────────────────────────────────────────
  ex(
    'agachamento',
    'Agachamento livre',
    'barra',
    ['quadriceps', 'gluteos'],
    ['adutores', 'lombar'],
  ),
  ex(
    'agachamento-pausado',
    'Agachamento com pausa',
    'barra',
    ['quadriceps', 'gluteos'],
    ['adutores', 'lombar'],
    {
      variacaoDe: 'agachamento',
    },
  ),
  ex(
    'agachamento-barra-baixa',
    'Agachamento barra baixa (low bar)',
    'barra',
    ['gluteos', 'quadriceps'],
    ['posteriores_coxa', 'adutores', 'lombar'],
    {
      variacaoDe: 'agachamento',
    },
  ),
  ex(
    'agachamento-frontal',
    'Agachamento frontal',
    'barra',
    ['quadriceps'],
    ['gluteos', 'abdomen'],
    {
      variacaoDe: 'agachamento',
    },
  ),
  ex(
    'agachamento-box',
    'Agachamento no box',
    'barra',
    ['quadriceps', 'gluteos'],
    ['posteriores_coxa', 'adutores'],
    {
      variacaoDe: 'agachamento',
    },
  ),
  ex(
    'agachamento-smith',
    'Agachamento no smith',
    'smith',
    ['quadriceps', 'gluteos'],
    ['adutores'],
    {
      variacaoDe: 'agachamento',
    },
  ),
  ex(
    'agachamento-goblet',
    'Agachamento goblet',
    'halteres',
    ['quadriceps', 'gluteos'],
    ['adutores', 'abdomen'],
    {
      variacaoDe: 'agachamento',
      modo: 'total',
    },
  ),
  ex('hack-squat', 'Hack squat', 'maquina', ['quadriceps'], ['gluteos']),
  ex('leg-press', 'Leg press 45°', 'maquina', ['quadriceps', 'gluteos'], ['adutores']),
  ex(
    'leg-press-unilateral',
    'Leg press unilateral',
    'maquina',
    ['quadriceps', 'gluteos'],
    ['adutores'],
    {
      variacaoDe: 'leg-press',
      modo: 'unilateral',
    },
  ),
  ex('cadeira-extensora', 'Cadeira extensora', 'maquina', ['quadriceps']),
  ex(
    'agachamento-bulgaro',
    'Agachamento búlgaro',
    'halteres',
    ['quadriceps', 'gluteos'],
    ['adutores'],
    {
      modo: 'unilateral',
    },
  ),
  ex('afundo', 'Afundo (passada)', 'halteres', ['quadriceps', 'gluteos'], ['adutores'], {
    modo: 'unilateral',
  }),
  ex('subida-banco', 'Subida no banco', 'halteres', ['quadriceps', 'gluteos'], [], {
    modo: 'unilateral',
  }),

  // ── Posteriores e glúteos ──────────────────────────────────────────────
  ex('mesa-flexora', 'Mesa flexora', 'maquina', ['posteriores_coxa']),
  ex('cadeira-flexora', 'Cadeira flexora', 'maquina', ['posteriores_coxa']),
  ex('flexao-nordica', 'Flexão nórdica', 'peso_corporal', ['posteriores_coxa']),
  ex('good-morning', 'Good morning', 'barra', ['posteriores_coxa', 'lombar'], ['gluteos']),
  ex(
    'elevacao-pelvica',
    'Elevação pélvica (hip thrust)',
    'barra',
    ['gluteos'],
    ['posteriores_coxa'],
  ),
  ex(
    'elevacao-pelvica-maquina',
    'Elevação pélvica na máquina',
    'maquina',
    ['gluteos'],
    ['posteriores_coxa'],
    {
      variacaoDe: 'elevacao-pelvica',
    },
  ),
  ex('gluteo-polia', 'Glúteo na polia (coice)', 'polia', ['gluteos'], ['posteriores_coxa'], {
    modo: 'unilateral',
  }),
  ex(
    'swing-kettlebell',
    'Swing com kettlebell',
    'kettlebell',
    ['gluteos', 'posteriores_coxa'],
    ['lombar'],
  ),
  ex('cadeira-abdutora', 'Cadeira abdutora', 'maquina', ['gluteos']),
  ex('cadeira-adutora', 'Cadeira adutora', 'maquina', ['adutores']),

  // ── Panturrilhas ───────────────────────────────────────────────────────
  ex('panturrilha-em-pe', 'Panturrilha em pé', 'maquina', ['panturrilhas']),
  ex('panturrilha-sentado', 'Panturrilha sentado', 'maquina', ['panturrilhas']),
  ex('panturrilha-leg-press', 'Panturrilha no leg press', 'maquina', ['panturrilhas'], [], {
    variacaoDe: 'panturrilha-em-pe',
  }),

  // ── Abdômen ────────────────────────────────────────────────────────────
  ex('prancha', 'Prancha', 'peso_corporal', ['abdomen']),
  ex('abdominal', 'Abdominal (crunch)', 'peso_corporal', ['abdomen']),
  ex('abdominal-polia', 'Abdominal na polia (ajoelhado)', 'polia', ['abdomen'], [], {
    variacaoDe: 'abdominal',
  }),
  ex('elevacao-pernas', 'Elevação de pernas na barra', 'peso_corporal', ['abdomen']),
  ex('roda-abdominal', 'Roda abdominal', 'outro', ['abdomen'], ['lombar']),
]
