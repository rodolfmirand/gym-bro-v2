// Push e pull da sincronização no servidor (ADR-0005, ADR-0050).
import { randomUUID } from 'node:crypto'
import {
  LIMITE_PULL,
  validarRegistroSync,
  vence,
  type RegistroInvalido,
  type RegistroSync,
  type RespostaPull,
  type RespostaPush,
  type TabelaSync,
} from '@gymbro/shared'
import { asc, eq, gt, sql } from 'drizzle-orm'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import * as schema from './schema'

const { registros, servidorMeta } = schema

export type BancoSync = PgDatabase<PgQueryResultHKT, typeof schema>

/** Número da trava que põe os pushes em fila: a ordem do cursor fica igual à ordem de gravação. */
const TRAVA_PUSH = 5050

const CHAVE_SERVIDOR = 'servidor_id'

/** Id deste banco: criado na primeira chamada e lido depois. Muda só se o banco for recriado (ADR-0050). */
export async function servidorId(db: BancoSync): Promise<string> {
  await db
    .insert(servidorMeta)
    .values({ chave: CHAVE_SERVIDOR, valor: randomUUID() })
    .onConflictDoNothing()
  const [linha] = await db
    .select({ valor: servidorMeta.valor })
    .from(servidorMeta)
    .where(eq(servidorMeta.chave, CHAVE_SERVIDOR))
  if (!linha) throw new Error('servidor_id não encontrado')
  return linha.valor
}

/**
 * Grava os registros que vencem o que o servidor tem (última escrita, ADR-0005). Cada registro é validado pelo
 * schema da tabela; os inválidos voltam com o motivo e não impedem os outros.
 */
export async function aplicarPush(
  db: BancoSync,
  itens: RegistroSync[],
): Promise<Omit<RespostaPush, 'servidorId'>> {
  const invalidos: RegistroInvalido[] = []
  // Um registro repetido no mesmo push fica só com a versão que vence (o upsert não aceita a mesma linha duas vezes).
  const validos = new Map<string, { tabela: TabelaSync; registro: Record<string, unknown> }>()
  for (const item of itens) {
    const r = validarRegistroSync(item.tabela, item.registro)
    if (!r.ok) {
      const id = item.registro.id
      invalidos.push({ tabela: item.tabela, id: typeof id === 'string' ? id : null, erro: r.erro })
      continue
    }
    const chave = `${item.tabela}\u0000${r.registro.id}`
    const atual = validos.get(chave)
    // Guarda o registro como veio (só validado), para um campo novo de um app mais recente não se perder.
    if (!atual || vence(r.registro, atual.registro as typeof r.registro))
      validos.set(chave, { tabela: item.tabela, registro: item.registro })
  }

  const linhas = [...validos.values()].map(({ tabela, registro }) => {
    const r = registro as {
      id: string
      updatedAt: number
      deviceId: string
      deletedAt: number | null
    }
    return {
      tabela,
      id: r.id,
      dados: registro,
      updatedAt: r.updatedAt,
      deviceId: r.deviceId,
      deletedAt: r.deletedAt,
    }
  })

  let aceitos = 0
  if (linhas.length > 0) {
    await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${TRAVA_PUSH})`)
      const gravados = await tx
        .insert(registros)
        .values(linhas)
        .onConflictDoUpdate({
          target: [registros.tabela, registros.id],
          set: {
            dados: sql`excluded.dados`,
            updatedAt: sql`excluded.updated_at`,
            deviceId: sql`excluded.device_id`,
            deletedAt: sql`excluded.deleted_at`,
            cursor: sql`nextval('registros_cursor_seq')`,
          },
          // Mesma regra do `vence` do shared: instante maior; no empate, aparelho maior byte a byte.
          setWhere: sql`(excluded.updated_at, excluded.device_id collate "C") > ("registros"."updated_at", "registros"."device_id" collate "C")`,
        })
        .returning({ id: registros.id })
      aceitos = gravados.length
    })
  }

  return { aceitos, ignorados: itens.length - invalidos.length - aceitos, invalidos }
}

/** Uma página de registros gravados depois do cursor `desde`, em ordem de gravação. */
export async function lerPull(
  db: BancoSync,
  desde: number,
): Promise<Omit<RespostaPull, 'servidorId'>> {
  const linhas = await db
    .select({ tabela: registros.tabela, dados: registros.dados, cursor: registros.cursor })
    .from(registros)
    .where(gt(registros.cursor, desde))
    .orderBy(asc(registros.cursor))
    .limit(LIMITE_PULL + 1)
  const pagina = linhas.slice(0, LIMITE_PULL)
  return {
    registros: pagina.map((l) => ({ tabela: l.tabela as TabelaSync, registro: l.dados })),
    cursor: pagina.at(-1)?.cursor ?? desde,
    temMais: linhas.length > LIMITE_PULL,
  }
}
