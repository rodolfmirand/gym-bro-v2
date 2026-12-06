// Rotas da sincronização (ADR-0050). Ficam em `/api/*`, então exigem a chave (ADR-0006).
import { PedidoPush, type RespostaErro, type RespostaPull, type RespostaPush } from '@gymbro/shared'
import type { Context, Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import type { BancoSync } from './banco/sync'
import { aplicarPush, lerPull, servidorId } from './banco/sync'

/** Um push tem no máximo 500 registros; 5 MB cobre com folga até sessões com nota longa. */
const TAMANHO_MAXIMO = 5 * 1024 * 1024

const erro = (c: Context, mensagem: string, status: 400 | 413 | 503) =>
  c.json<RespostaErro>({ erro: mensagem }, status)

export function rotasSync(app: Hono, db: BancoSync | null): void {
  app.post(
    '/api/sync/push',
    bodyLimit({ maxSize: TAMANHO_MAXIMO, onError: (c) => erro(c, 'Pedido grande demais.', 413) }),
    async (c) => {
      if (!db) return erro(c, 'Banco não configurado no servidor.', 503)
      let corpo: unknown
      try {
        corpo = await c.req.json()
      } catch {
        return erro(c, 'Corpo do pedido não é JSON.', 400)
      }
      const pedido = PedidoPush.safeParse(corpo)
      if (!pedido.success) {
        const detalhe = pedido.error.issues
          .slice(0, 3)
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ')
        return erro(c, `Pedido inválido: ${detalhe}`, 400)
      }
      const resultado = await aplicarPush(db, pedido.data.registros)
      return c.json<RespostaPush>({ ...resultado, servidorId: await servidorId(db) })
    },
  )

  app.get('/api/sync/pull', async (c) => {
    if (!db) return erro(c, 'Banco não configurado no servidor.', 503)
    const desde = Number(c.req.query('desde') ?? '0')
    if (!Number.isSafeInteger(desde) || desde < 0) return erro(c, 'Cursor inválido.', 400)
    const pagina = await lerPull(db, desde)
    return c.json<RespostaPull>({ ...pagina, servidorId: await servidorId(db) })
  })
}
