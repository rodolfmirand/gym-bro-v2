// Schemas compartilhados entre app e API. Usa `zod/mini` (API funcional) para o bundle do
// app ficar pequeno (ADR-0017): prefira `z.optional(x)` a `x.optional()`, etc.
import * as z from 'zod/mini'

/** Header em que o app envia a chave de sincronização (ADR-0006). */
export const HEADER_CHAVE = 'authorization'

/** Monta o valor do header de autorização a partir da chave. */
export function valorHeaderChave(chave: string): string {
  return `Bearer ${chave}`
}

export const EstadoBanco = z.enum(['conectado', 'erro', 'nao_configurado'])
export type EstadoBanco = z.infer<typeof EstadoBanco>

/** Resposta de `GET /api/saude` (pública). */
export const RespostaSaude = z.object({
  status: z.literal('ok'),
  versao: z.string(),
  banco: EstadoBanco,
})
export type RespostaSaude = z.infer<typeof RespostaSaude>

/** Resposta de `GET /api/ping` (protegida pela chave). */
export const RespostaPing = z.object({
  ok: z.literal(true),
})
export type RespostaPing = z.infer<typeof RespostaPing>

/** Corpo padrão de erro da API. */
export const RespostaErro = z.object({
  erro: z.string(),
})
export type RespostaErro = z.infer<typeof RespostaErro>
