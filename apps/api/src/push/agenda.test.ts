// Testes da agenda de push (S6.1) contra um Postgres de verdade, com um envio falso. Rodam só com
// DATABASE_URL_TESTE definida (ver `banco/sync.test.ts`).
import { fileURLToPath } from 'node:url'
import type { InscricaoPush, MensagemPush } from '@gymbro/shared'
import { eq, sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import * as schema from '../banco/schema'
import type { BancoSync } from '../banco/sync'
import { ATRASO_MAXIMO_MS, criarAgendaPush, type AgendaPush, type ResultadoEnvio } from './agenda'

const url = process.env.DATABASE_URL_TESTE
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))

describe.skipIf(!url)('agenda de push', () => {
  let cliente: postgres.Sql
  let db: BancoSync
  let enviados: { inscricao: InscricaoPush; mensagem: MensagemPush }[]
  let resposta: ResultadoEnvio
  let agenda: AgendaPush

  const inscricao: InscricaoPush = {
    endpoint: 'https://push.exemplo/abc',
    keys: { p256dh: 'chave', auth: 'segredo' },
  }

  const linha = async () =>
    (
      await db
        .select()
        .from(schema.inscricoesPush)
        .where(eq(schema.inscricoesPush.endpoint, inscricao.endpoint))
    )[0]

  beforeAll(async () => {
    cliente = postgres(url!, { max: 3, onnotice: () => {} })
    const banco = drizzle(cliente, { schema })
    await migrate(banco, {
      migrationsFolder: fileURLToPath(new URL('../../drizzle', import.meta.url)),
    })
    db = banco
  })

  afterAll(async () => {
    await cliente?.end({ timeout: 5 })
  })

  beforeEach(async () => {
    await db.execute(sql`truncate table inscricoes_push`)
    enviados = []
    resposta = 'ok'
    agenda = criarAgendaPush(db, async (i, m) => {
      enviados.push({ inscricao: i, mensagem: m })
      return resposta
    })
    await agenda.inscrever(inscricao)
  })

  afterEach(() => agenda.parar())

  it('envia no horário de término, com o texto e a URL do descanso', async () => {
    expect(await agenda.agendar(inscricao.endpoint, Date.now() + 80, '/treino/s1')).toBe(true)
    await esperar(30)
    expect(enviados).toHaveLength(0)
    await esperar(150)
    expect(enviados).toEqual([
      {
        inscricao,
        mensagem: {
          titulo: 'Descanso acabou',
          corpo: 'Bora para a próxima série!',
          url: '/treino/s1',
          tag: 'descanso',
        },
      },
    ])
    expect((await linha())?.agendadoPara).toBeNull()
  })

  it('reagendar substitui o aviso anterior', async () => {
    await agenda.agendar(inscricao.endpoint, Date.now() + 60, '/treino/s1')
    await agenda.agendar(inscricao.endpoint, Date.now() + 200, '/treino/s1')
    await esperar(120)
    expect(enviados).toHaveLength(0)
    await esperar(200)
    expect(enviados).toHaveLength(1)
  })

  it('cancelar impede o envio', async () => {
    await agenda.agendar(inscricao.endpoint, Date.now() + 60, '/treino/s1')
    await agenda.cancelar(inscricao.endpoint)
    await esperar(150)
    expect(enviados).toHaveLength(0)
    expect((await linha())?.agendadoPara).toBeNull()
  })

  it('não agenda para uma inscrição desconhecida', async () => {
    expect(await agenda.agendar('https://push.exemplo/outra', Date.now() + 60, '/')).toBe(false)
  })

  it('apaga a inscrição que o serviço de push dá como expirada', async () => {
    resposta = 'expirada'
    await agenda.agendar(inscricao.endpoint, Date.now() + 20, '/')
    await esperar(150)
    expect(enviados).toHaveLength(1)
    expect(await linha()).toBeUndefined()
  })

  it('retoma o pendente depois de um reinício e descarta o muito atrasado', async () => {
    await agenda.agendar(inscricao.endpoint, Date.now() + 100, '/treino/s1')
    agenda.parar() // o processo "caiu"
    const nova = criarAgendaPush(db, async (i, m) => {
      enviados.push({ inscricao: i, mensagem: m })
      return 'ok'
    })
    expect(await nova.retomar()).toBe(1)
    await esperar(250)
    expect(enviados).toHaveLength(1)

    await db
      .update(schema.inscricoesPush)
      .set({ agendadoPara: Date.now() - ATRASO_MAXIMO_MS - 1000, url: '/' })
    expect(await nova.retomar()).toBe(0)
    expect((await linha())?.agendadoPara).toBeNull()
    nova.parar()
  })

  it('reinscrever não apaga o aviso agendado', async () => {
    await agenda.agendar(inscricao.endpoint, Date.now() + 5000, '/treino/s1')
    await agenda.inscrever({ ...inscricao, keys: { p256dh: 'nova', auth: 'nova' } })
    const l = await linha()
    expect(l?.agendadoPara).not.toBeNull()
    expect(l?.p256dh).toBe('nova')
  })
})
