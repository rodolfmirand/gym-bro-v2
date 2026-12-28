import { AerobicoExecutado } from './aerobico'
import { Configuracoes } from './configuracoes'
import { Exercicio } from './exercicio'
import { DiaTreino, ExercicioPrescrito, Programa, SemanaPrograma } from './programa'
import { ExercicioSessao, SerieExecutada, Sessao } from './sessao'

/** Tabelas de registros do banco local e o schema que valida cada uma (ADR-0023). */
export const esquemas = {
  exercicios: Exercicio,
  programas: Programa,
  semanasPrograma: SemanaPrograma,
  diasTreino: DiaTreino,
  exerciciosPrescritos: ExercicioPrescrito,
  sessoes: Sessao,
  exerciciosSessao: ExercicioSessao,
  seriesExecutadas: SerieExecutada,
  aerobicosExecutados: AerobicoExecutado,
  configuracoes: Configuracoes,
} as const
