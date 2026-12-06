// Contrato da Web Push do fim do descanso (ADR-0052).
import * as z from 'zod/mini'
import { Instante } from './modelo/registro'

/** Inscrição de push do navegador (`PushSubscription.toJSON()`), só com o que o servidor usa. */
export const InscricaoPush = z.object({
  endpoint: z.url().check(z.maxLength(2000)),
  keys: z.object({
    p256dh: z.string().check(z.minLength(1), z.maxLength(200)),
    auth: z.string().check(z.minLength(1), z.maxLength(100)),
  }),
})
export type InscricaoPush = z.infer<typeof InscricaoPush>

/** Resposta de `GET /api/push/chave`: a chave pública VAPID, em base64url. */
export const RespostaChavePush = z.object({ chavePublica: z.string() })
export type RespostaChavePush = z.infer<typeof RespostaChavePush>

/** Corpo de `PUT /api/push/inscricao`. */
export const PedidoInscricaoPush = z.object({ inscricao: InscricaoPush })
export type PedidoInscricaoPush = z.infer<typeof PedidoInscricaoPush>

/** Corpo de `PUT /api/push/agendamento`: avisa em `terminaEm` e abre `url` ao tocar. */
export const PedidoAgendamentoPush = z.object({
  endpoint: z.string().check(z.minLength(1), z.maxLength(2000)),
  terminaEm: Instante,
  url: z.string().check(z.startsWith('/'), z.maxLength(200)),
})
export type PedidoAgendamentoPush = z.infer<typeof PedidoAgendamentoPush>

/** Corpo de `DELETE /api/push/agendamento`. */
export const PedidoCancelamentoPush = z.object({
  endpoint: z.string().check(z.minLength(1), z.maxLength(2000)),
})
export type PedidoCancelamentoPush = z.infer<typeof PedidoCancelamentoPush>

/** O que a push leva até o service worker. */
export type MensagemPush = { titulo: string; corpo: string; url: string; tag: string }

/** Texto e etiqueta do aviso: os mesmos da notificação local, para uma substituir a outra (ADR-0052). */
export function mensagemFimDescanso(url: string): MensagemPush {
  return { titulo: 'Descanso acabou', corpo: 'Bora para a próxima série!', url, tag: 'descanso' }
}
