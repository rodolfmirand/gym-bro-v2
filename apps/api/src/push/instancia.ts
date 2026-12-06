// A agenda de push do processo, criada só com banco e chaves VAPID (ADR-0052).
import { db } from '../banco/conexao'
import { config } from '../config'
import { criarAgendaPush } from './agenda'
import { criarEnvio } from './envio'

export const push =
  db && config.vapid
    ? { agenda: criarAgendaPush(db, criarEnvio(config.vapid)), chavePublica: config.vapid.publica }
    : null
