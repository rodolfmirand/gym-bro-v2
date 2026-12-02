import { serve } from '@hono/node-server'
import { criarApp } from './app'
import { aplicarMigrations, fecharBanco } from './banco/conexao'
import { config } from './config'

if (!config.chave) {
  console.warn('[api] GYMBRO_API_KEY não definida: rotas protegidas vão responder 503.')
}

await aplicarMigrations()

const servidor = serve({ fetch: criarApp().fetch, port: config.porta }, (info) => {
  console.info(`[api] GymBro ${config.versao} ouvindo na porta ${info.port}`)
})

async function encerrar(sinal: string) {
  console.info(`[api] ${sinal} recebido, encerrando…`)
  servidor.close()
  await fecharBanco()
  process.exit(0)
}

process.on('SIGTERM', () => void encerrar('SIGTERM'))
process.on('SIGINT', () => void encerrar('SIGINT'))
