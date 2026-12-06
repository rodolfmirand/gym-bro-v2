import { serve } from '@hono/node-server'
import { criarApp } from './app'
import { aplicarMigrations, fecharBanco } from './banco/conexao'
import { config } from './config'
import { push } from './push/instancia'

if (!config.chave) {
  console.warn('[api] GYMBRO_API_KEY não definida: rotas protegidas vão responder 503.')
}

await aplicarMigrations()

// Avisos de descanso que estavam agendados antes de um reinício ou deploy (ADR-0052).
if (push) console.info(`[push] ${await push.agenda.retomar()} aviso(s) retomado(s).`)
else console.warn('[push] VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY ou banco ausentes: sem Web Push.')

const servidor = serve({ fetch: criarApp().fetch, port: config.porta }, (info) => {
  console.info(`[api] GymBro ${config.versao} ouvindo na porta ${info.port}`)
})

async function encerrar(sinal: string) {
  console.info(`[api] ${sinal} recebido, encerrando…`)
  servidor.close()
  push?.agenda.parar()
  await fecharBanco()
  process.exit(0)
}

process.on('SIGTERM', () => void encerrar('SIGTERM'))
process.on('SIGINT', () => void encerrar('SIGINT'))
