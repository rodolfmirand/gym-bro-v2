import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'
import type { EstadoBanco } from '@gymbro/shared'
import { config } from '../config'
import * as schema from './schema'
import { servidorId, type BancoSync } from './sync'

function criarConexao(url: string) {
  const cliente = postgres(url, {
    max: 3,
    // Fecha conexões ociosas para não impedir a suspensão por inatividade da Railway (ADR-0003/0004).
    idle_timeout: 20,
    connect_timeout: 10,
    // Notices do Postgres (ex.: "schema já existe, pulando" nas migrations) não são erros.
    onnotice: () => {},
  })
  return { cliente, db: drizzle(cliente, { schema }) }
}

const conexao = config.urlBanco ? criarConexao(config.urlBanco) : null

export const db: BancoSync | null = conexao?.db ?? null

/** Aplica as migrations pendentes. Roda na subida do servidor (S0.6). */
export async function aplicarMigrations(): Promise<void> {
  if (!conexao) {
    console.warn('[banco] DATABASE_URL não definida: rodando sem banco.')
    return
  }
  await migrate(conexao.db, { migrationsFolder: config.pastaMigrations })
  await conexao.db
    .insert(schema.servidorMeta)
    .values({ chave: 'versao_api', valor: config.versao })
    .onConflictDoUpdate({
      target: schema.servidorMeta.chave,
      set: { valor: config.versao, atualizadoEm: sql`now()` },
    })
  // Cria o id deste banco na primeira subida (ADR-0050).
  await servidorId(conexao.db)
  console.info('[banco] migrations aplicadas.')
}

export async function estadoBanco(): Promise<EstadoBanco> {
  if (!conexao) return 'nao_configurado'
  try {
    await conexao.db.execute(sql`select 1`)
    return 'conectado'
  } catch (e) {
    console.error('[banco] falha no teste de conexão:', e)
    return 'erro'
  }
}

export async function fecharBanco(): Promise<void> {
  await conexao?.cliente.end({ timeout: 5 })
}
