import { createHash, timingSafeEqual } from 'node:crypto'
import type { MiddlewareHandler } from 'hono'
import { HEADER_CHAVE, type RespostaErro } from '@gymbro/shared'
import { config } from './config'

const ROTAS_PUBLICAS = new Set(['/api/saude'])

function hash(valor: string): Buffer {
  return createHash('sha256').update(valor).digest()
}

/** Comparação em tempo constante (o hash iguala os tamanhos). */
function chaveConfere(recebida: string, esperada: string): boolean {
  return timingSafeEqual(hash(recebida), hash(esperada))
}

/**
 * Exige a chave de sincronização em `/api/*` (ADR-0006).
 * Falha fechado: se o servidor não tem chave configurada, nenhuma rota protegida responde.
 */
export const exigirChave: MiddlewareHandler = async (c, next) => {
  if (ROTAS_PUBLICAS.has(c.req.path)) return next()

  if (!config.chave) {
    return c.json<RespostaErro>({ erro: 'Chave de sincronização não configurada no servidor.' }, 503)
  }

  const header = c.req.header(HEADER_CHAVE) ?? ''
  const recebida = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : ''
  if (!recebida || !chaveConfere(recebida, config.chave)) {
    return c.json<RespostaErro>({ erro: 'Chave inválida.' }, 401)
  }

  return next()
}
