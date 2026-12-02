// Listas fixas do domínio (ADR-0023). Os valores são gravados nos registros; os rótulos são só para a UI.
import * as z from 'zod/mini'

/** Grupos musculares usados em filtros, volume semanal e metas (ADR-0007). */
export const GrupoMuscular = z.enum([
  'peito',
  'costas',
  'trapezio',
  'deltoide_anterior',
  'deltoide_lateral',
  'deltoide_posterior',
  'biceps',
  'triceps',
  'antebracos',
  'abdomen',
  'lombar',
  'gluteos',
  'quadriceps',
  'posteriores_coxa',
  'adutores',
  'panturrilhas',
])
export type GrupoMuscular = z.infer<typeof GrupoMuscular>

export const rotuloGrupoMuscular: Record<GrupoMuscular, string> = {
  peito: 'Peito',
  costas: 'Costas',
  trapezio: 'Trapézio',
  deltoide_anterior: 'Deltoide anterior',
  deltoide_lateral: 'Deltoide lateral',
  deltoide_posterior: 'Deltoide posterior',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebracos: 'Antebraços',
  abdomen: 'Abdômen',
  lombar: 'Lombar',
  gluteos: 'Glúteos',
  quadriceps: 'Quadríceps',
  posteriores_coxa: 'Posteriores de coxa',
  adutores: 'Adutores',
  panturrilhas: 'Panturrilhas',
}

/** Equipamento principal do exercício (filtro da biblioteca). */
export const Equipamento = z.enum([
  'barra',
  'barra_ez',
  'halteres',
  'kettlebell',
  'maquina',
  'polia',
  'smith',
  'peso_corporal',
  'elastico',
  'outro',
])
export type Equipamento = z.infer<typeof Equipamento>

export const rotuloEquipamento: Record<Equipamento, string> = {
  barra: 'Barra',
  barra_ez: 'Barra W',
  halteres: 'Halteres',
  kettlebell: 'Kettlebell',
  maquina: 'Máquina',
  polia: 'Polia',
  smith: 'Smith',
  peso_corporal: 'Peso corporal',
  elastico: 'Elástico',
  outro: 'Outro',
}

/**
 * Tipos de série (ADR-0007). `aquecimento` nunca conta para volume, e1RM ou PR.
 * Superset/biset não é tipo de série: é um agrupamento de exercícios (`grupoSuperset`).
 */
export const TipoSerie = z.enum([
  'aquecimento',
  'trabalho',
  'top_set',
  'back_off',
  'amrap',
  'drop_set',
  'rest_pause',
  'myo_reps',
  'cluster',
])
export type TipoSerie = z.infer<typeof TipoSerie>

export const rotuloTipoSerie: Record<TipoSerie, string> = {
  aquecimento: 'Aquecimento',
  trabalho: 'Trabalho',
  top_set: 'Top set',
  back_off: 'Back-off',
  amrap: 'AMRAP',
  drop_set: 'Drop set',
  rest_pause: 'Rest-pause',
  myo_reps: 'Myo-reps',
  cluster: 'Cluster',
}

/**
 * Como a carga digitada se relaciona com o movimento (ADR-0024):
 * - `total`: os dois lados juntos, o número é o total (barra, máquina com uma pilha);
 * - `por_lado`: os dois lados juntos, o número é de cada lado (halteres, máquina iso-lateral);
 * - `unilateral`: um lado por vez, carga e reps do lado que trabalha.
 */
export const ModoCarga = z.enum(['total', 'por_lado', 'unilateral'])
export type ModoCarga = z.infer<typeof ModoCarga>

export const rotuloModoCarga: Record<ModoCarga, string> = {
  total: 'Total',
  por_lado: 'Por lado',
  unilateral: 'Unilateral',
}

/** Regra de sugestão de carga da próxima sessão, por exercício (ADR-0007). */
export const RegraProgressao = z.enum(['dupla', 'rpe', 'percentual', 'nenhuma'])
export type RegraProgressao = z.infer<typeof RegraProgressao>

/** RPE de 6 a 10, com meio ponto (ADR-0007). RIR = 10 − RPE. */
export const Rpe = z.number().check(z.gte(6), z.lte(10), z.multipleOf(0.5))
export type Rpe = z.infer<typeof Rpe>

/** Dias da semana, começando na segunda (ADR-0028). */
export const DiaSemana = z.enum(['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'])
export type DiaSemana = z.infer<typeof DiaSemana>

export const rotuloDiaSemana: Record<DiaSemana, string> = {
  seg: 'Segunda',
  ter: 'Terça',
  qua: 'Quarta',
  qui: 'Quinta',
  sex: 'Sexta',
  sab: 'Sábado',
  dom: 'Domingo',
}

export const rotuloCurtoDiaSemana: Record<DiaSemana, string> = {
  seg: 'Seg',
  ter: 'Ter',
  qua: 'Qua',
  qui: 'Qui',
  sex: 'Sex',
  sab: 'Sáb',
  dom: 'Dom',
}

/** Dia da semana de uma data (no fuso do aparelho). */
export function diaSemanaDe(data: Date): DiaSemana {
  const ordem: DiaSemana[] = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab']
  return ordem[data.getDay()] ?? 'seg'
}
