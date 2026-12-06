// Testes do push e do pull contra um Postgres de verdade (S5.2). Rodam só com DATABASE_URL_TESTE definida, por
// exemplo o banco `gymbro_teste` do compose.yaml:
//   DATABASE_URL_TESTE=postgres://gymbro:gymbro@localhost:5433/gymbro_teste pnpm --filter @gymbro/api test
import { fileURLToPath } from 'node:url'
import { LIMITE_PULL, type RegistroSync } from '@gymbro/shared'
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import * as schema from './schema'
import { aplicarPush, lerPull, servidorId, type BancoSync } from './sync'

const url = process.env.DATABASE_URL_TESTE

describe.skipIf(!url)('sync no servidor', () => {
  let cliente: postgres.Sql
  let db: BancoSync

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
    await db.execute(sql`truncate table registros restart identity`)
  })

  function sessao(
    id: string,
    updatedAt: number,
    deviceId = 'aparelho-a',
    extra: Record<string, unknown> = {},
  ): RegistroSync {
    return {
      tabela: 'sessoes',
      registro: {
        id,
        createdAt: 1,
        updatedAt,
        deletedAt: null,
        deviceId,
        programaId: null,
        diaTreinoId: null,
        iniciadaEm: 1_000,
        terminadaEm: null,
        deload: false,
        pulada: false,
        pesoCorporalKg: null,
        notas: '',
        ...extra,
      },
    }
  }

  it('grava um registro novo e o devolve no pull', async () => {
    const push = await aplicarPush(db, [sessao('s1', 10)])
    expect(push).toEqual({ aceitos: 1, ignorados: 0, invalidos: [] })
    const pull = await lerPull(db, 0)
    expect(pull.registros).toEqual([sessao('s1', 10)])
    expect(pull.cursor).toBeGreaterThan(0)
    expect(pull.temMais).toBe(false)
  })

  it('a escrita mais antiga perde e não mexe no cursor', async () => {
    await aplicarPush(db, [sessao('s1', 10, 'a', { notas: 'nova' })])
    const { cursor } = await lerPull(db, 0)
    const push = await aplicarPush(db, [sessao('s1', 9, 'b', { notas: 'antiga' })])
    expect(push).toMatchObject({ aceitos: 0, ignorados: 1 })
    expect((await lerPull(db, cursor)).registros).toEqual([])
    expect((await lerPull(db, 0)).registros[0]?.registro.notas).toBe('nova')
  })

  it('a escrita mais nova vence e volta no pull com cursor novo', async () => {
    await aplicarPush(db, [sessao('s1', 10), sessao('s2', 10)])
    const { cursor } = await lerPull(db, 0)
    await aplicarPush(db, [sessao('s1', 11, 'b', { notas: 'editada' })])
    const pull = await lerPull(db, cursor)
    expect(pull.registros).toEqual([sessao('s1', 11, 'b', { notas: 'editada' })])
    expect(pull.cursor).toBeGreaterThan(cursor)
  })

  it('no empate de instante, vence o aparelho maior', async () => {
    await aplicarPush(db, [sessao('s1', 10, 'b', { notas: 'b' })])
    expect(await aplicarPush(db, [sessao('s1', 10, 'a', { notas: 'a' })])).toMatchObject({
      aceitos: 0,
    })
    expect(await aplicarPush(db, [sessao('s1', 10, 'c', { notas: 'c' })])).toMatchObject({
      aceitos: 1,
    })
    expect((await lerPull(db, 0)).registros[0]?.registro.notas).toBe('c')
  })

  it('reenviar a mesma versão é ignorado', async () => {
    await aplicarPush(db, [sessao('s1', 10)])
    expect(await aplicarPush(db, [sessao('s1', 10)])).toMatchObject({ aceitos: 0, ignorados: 1 })
  })

  it('a exclusão sobe como soft delete e desce no pull', async () => {
    await aplicarPush(db, [sessao('s1', 10)])
    const { cursor } = await lerPull(db, 0)
    await aplicarPush(db, [sessao('s1', 12, 'a', { deletedAt: 12 })])
    const pull = await lerPull(db, cursor)
    expect(pull.registros).toHaveLength(1)
    expect(pull.registros[0]?.registro.deletedAt).toBe(12)
  })

  it('um registro inválido volta com o motivo e não impede os outros', async () => {
    const push = await aplicarPush(db, [sessao('s1', 10), sessao('s2', 10, 'a', { deload: 'sim' })])
    expect(push.aceitos).toBe(1)
    expect(push.invalidos).toEqual([
      { tabela: 'sessoes', id: 's2', erro: expect.stringContaining('deload') },
    ])
  })

  it('um registro repetido no mesmo push fica com a versão que vence', async () => {
    const push = await aplicarPush(db, [
      sessao('s1', 11, 'a', { notas: 'nova' }),
      sessao('s1', 10, 'a', { notas: 'antiga' }),
    ])
    expect(push).toMatchObject({ aceitos: 1, ignorados: 1 })
    expect((await lerPull(db, 0)).registros[0]?.registro.notas).toBe('nova')
  })

  it('guarda campos que o schema do servidor ainda não conhece', async () => {
    await aplicarPush(db, [sessao('s1', 10, 'a', { campoNovo: 1 })])
    expect((await lerPull(db, 0)).registros[0]?.registro.campoNovo).toBe(1)
  })

  it('pagina o pull em ordem de gravação', async () => {
    const total = LIMITE_PULL + 5
    const itens = Array.from({ length: total }, (_, i) => sessao(`s${i}`, 10))
    for (let i = 0; i < total; i += 500) await aplicarPush(db, itens.slice(i, i + 500))
    const primeira = await lerPull(db, 0)
    expect(primeira.registros).toHaveLength(LIMITE_PULL)
    expect(primeira.temMais).toBe(true)
    const segunda = await lerPull(db, primeira.cursor)
    expect(segunda.registros.map((r) => r.registro.id)).toEqual(
      itens.slice(LIMITE_PULL).map((r) => r.registro.id),
    )
    expect(segunda.temMais).toBe(false)
    expect((await lerPull(db, segunda.cursor)).registros).toEqual([])
  })

  it('o id do servidor é estável', async () => {
    const id = await servidorId(db)
    expect(await servidorId(db)).toBe(id)
  })
})
