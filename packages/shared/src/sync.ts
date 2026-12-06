// Contrato da sincronização entre aparelho e servidor (ADR-0005, ADR-0050): tabelas sincronizáveis, quem vence um
// conflito e o formato do push e do pull.
import * as z from 'zod/mini'
import {
  Configuracoes,
  DiaTreino,
  Exercicio,
  ExercicioPrescrito,
  ExercicioSessao,
  Programa,
  SemanaPrograma,
  SerieExecutada,
  Sessao,
} from './modelo'

/** Tabelas de registros sincronizáveis e o schema que valida cada uma (no aparelho e no servidor). */
export const esquemasSync = {
  exercicios: Exercicio,
  programas: Programa,
  semanasPrograma: SemanaPrograma,
  diasTreino: DiaTreino,
  exerciciosPrescritos: ExercicioPrescrito,
  sessoes: Sessao,
  exerciciosSessao: ExercicioSessao,
  seriesExecutadas: SerieExecutada,
  configuracoes: Configuracoes,
} as const

export const TabelaSync = z.enum([
  'exercicios',
  'programas',
  'semanasPrograma',
  'diasTreino',
  'exerciciosPrescritos',
  'sessoes',
  'exerciciosSessao',
  'seriesExecutadas',
  'configuracoes',
])
export type TabelaSync = z.infer<typeof TabelaSync>

/** Máximo de registros por push. */
export const LIMITE_PUSH = 500
/** Máximo de registros por página do pull. */
export const LIMITE_PULL = 1000

/** O que decide um conflito: o instante da escrita e, no empate, o aparelho. */
export type VersaoRegistro = { updatedAt: number; deviceId: string }

/**
 * `a` vence `b` pela última escrita (ADR-0005): `updatedAt` maior; no empate, `deviceId` maior, comparado por
 * unidade de código (igual à collation `C` do Postgres, ADR-0050). Versões iguais não vencem.
 */
export function vence(a: VersaoRegistro, b: VersaoRegistro): boolean {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt
  return a.deviceId > b.deviceId
}

/** Um registro com a tabela a que pertence. O registro é validado pelo schema da tabela. */
export const RegistroSync = z.object({
  tabela: TabelaSync,
  registro: z.record(z.string(), z.unknown()),
})
export type RegistroSync = z.infer<typeof RegistroSync>

/** Corpo de `POST /api/sync/push`. */
export const PedidoPush = z.object({
  registros: z.array(RegistroSync).check(z.maxLength(LIMITE_PUSH)),
})
export type PedidoPush = z.infer<typeof PedidoPush>

/** Registro recusado pela validação, com o motivo. */
export const RegistroInvalido = z.object({
  tabela: z.string(),
  id: z.nullable(z.string()),
  erro: z.string(),
})
export type RegistroInvalido = z.infer<typeof RegistroInvalido>

/** Resposta de `POST /api/sync/push`. */
export const RespostaPush = z.object({
  /** Gravados por vencerem o que o servidor tinha (ou por serem novos). */
  aceitos: z.int(),
  /** O servidor já tinha uma versão igual ou mais nova. */
  ignorados: z.int(),
  invalidos: z.array(RegistroInvalido),
  servidorId: z.string(),
})
export type RespostaPush = z.infer<typeof RespostaPush>

/** Resposta de `GET /api/sync/pull?desde=<cursor>`. */
export const RespostaPull = z.object({
  registros: z.array(RegistroSync),
  /** Cursor do último registro da página (ou o `desde`, se a página veio vazia). */
  cursor: z.int().check(z.gte(0)),
  temMais: z.boolean(),
  servidorId: z.string(),
})
export type RespostaPull = z.infer<typeof RespostaPull>

/** Valida um registro pelo schema da tabela. Devolve o registro limpo ou a mensagem de erro. */
export function validarRegistroSync(
  tabela: TabelaSync,
  registro: unknown,
):
  { ok: true; registro: z.infer<(typeof esquemasSync)[TabelaSync]> } | { ok: false; erro: string } {
  const resultado = esquemasSync[tabela].safeParse(registro)
  if (resultado.success) return { ok: true, registro: resultado.data }
  return {
    ok: false,
    erro: resultado.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
  }
}
