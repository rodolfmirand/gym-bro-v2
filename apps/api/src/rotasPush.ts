// Rotas da Web Push do fim do descanso (ADR-0052). Ficam em `/api/*`, então exigem a chave (ADR-0006).
import {
  PedidoAgendamentoPush,
  PedidoCancelamentoPush,
  PedidoInscricaoPush,
  type RespostaChavePush,
  type RespostaErro,
} from '@gymbro/shared'
import type { Context, Hono } from 'hono'
import type { AgendaPush } from './push/agenda'

type Validador<T> = {
  safeParse: (v: unknown) => { success: true; data: T } | { success: false }
}

async function lerCorpo<T>(c: Context, schema: Validador<T>): Promise<T | null> {
  const corpo: unknown = await c.req.json().catch(() => null)
  const r = schema.safeParse(corpo)
  return r.success ? r.data : null
}

const erro = (c: Context, mensagem: string, status: 400 | 404 | 503) =>
  c.json<RespostaErro>({ erro: mensagem }, status)

/** `push` nulo: servidor sem banco ou sem chaves VAPID; as rotas respondem 503 e o app fica só com o aviso local. */
export function rotasPush(app: Hono, push: { agenda: AgendaPush; chavePublica: string } | null) {
  const semPush = (c: Context) => erro(c, 'Notificações não configuradas no servidor.', 503)

  app.get('/api/push/chave', (c) =>
    push ? c.json<RespostaChavePush>({ chavePublica: push.chavePublica }) : semPush(c),
  )

  app.put('/api/push/inscricao', async (c) => {
    if (!push) return semPush(c)
    const pedido = await lerCorpo(c, PedidoInscricaoPush)
    if (!pedido) return erro(c, 'Inscrição inválida.', 400)
    await push.agenda.inscrever(pedido.inscricao)
    return c.body(null, 204)
  })

  app.put('/api/push/agendamento', async (c) => {
    if (!push) return semPush(c)
    const pedido = await lerCorpo(c, PedidoAgendamentoPush)
    if (!pedido) return erro(c, 'Agendamento inválido.', 400)
    const ok = await push.agenda.agendar(pedido.endpoint, pedido.terminaEm, pedido.url)
    return ok ? c.body(null, 204) : erro(c, 'Inscrição não encontrada.', 404)
  })

  app.delete('/api/push/agendamento', async (c) => {
    if (!push) return semPush(c)
    const pedido = await lerCorpo(c, PedidoCancelamentoPush)
    if (!pedido) return erro(c, 'Pedido inválido.', 400)
    await push.agenda.cancelar(pedido.endpoint)
    return c.body(null, 204)
  })
}
