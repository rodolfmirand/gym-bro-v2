import { Hono } from 'hono'
import type { RespostaErro, RespostaPing, RespostaSaude } from '@gymbro/shared'
import { db, estadoBanco } from './banco/conexao'
import { exigirChave } from './chave'
import { config } from './config'
import { servirApp } from './estatico'
import { push } from './push/instancia'
import { rotasPush } from './rotasPush'
import { rotasSync } from './rotasSync'

export function criarApp(): Hono {
  const app = new Hono()

  app.use('/api/*', exigirChave)

  // Pública: usada pelo healthcheck da Railway.
  app.get('/api/saude', async (c) =>
    c.json<RespostaSaude>({ status: 'ok', versao: config.versao, banco: await estadoBanco() }),
  )

  // Protegida: o app usa para testar a chave (S0.8).
  app.get('/api/ping', (c) => c.json<RespostaPing>({ ok: true }))

  // Protegidas: push e pull da sincronização (S5.2, ADR-0050).
  rotasSync(app, db)

  // Protegidas: Web Push do fim do descanso (S6.1, ADR-0052).
  rotasPush(app, push)

  app.all('/api/*', (c) => c.json<RespostaErro>({ erro: 'Rota não encontrada.' }, 404))

  servirApp(app)

  app.onError((erro, c) => {
    console.error('[api] erro não tratado:', erro)
    return c.json<RespostaErro>({ erro: 'Erro interno.' }, 500)
  })

  return app
}
