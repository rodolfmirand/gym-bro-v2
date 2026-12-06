// Envio pela biblioteca web-push, com as chaves VAPID da configuração (ADR-0052).
import { sendNotification, WebPushError } from 'web-push'
import type { Envio } from './agenda'

export type ChavesVapid = { publica: string; privada: string; subject: string }

export function criarEnvio(vapid: ChavesVapid): Envio {
  return async (inscricao, mensagem) => {
    try {
      await sendNotification(inscricao, JSON.stringify(mensagem), {
        TTL: 60,
        urgency: 'high',
        topic: 'descanso',
        vapidDetails: {
          subject: vapid.subject,
          publicKey: vapid.publica,
          privateKey: vapid.privada,
        },
      })
      return 'ok'
    } catch (e) {
      if (e instanceof WebPushError && (e.statusCode === 404 || e.statusCode === 410))
        return 'expirada'
      console.error(
        '[push] falha ao enviar:',
        e instanceof WebPushError ? `HTTP ${e.statusCode}` : e instanceof Error ? e.message : e,
      )
      return 'falhou'
    }
  }
}
