import {
  bigint,
  bigserial,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

/** Metadados do servidor: versão da API e o id deste banco (`servidor_id`, ADR-0050). */
export const servidorMeta = pgTable('servidor_meta', {
  chave: text('chave').primaryKey(),
  valor: text('valor').notNull(),
  atualizadoEm: timestamp('atualizado_em', { withTimezone: true }).notNull().defaultNow(),
})

/**
 * Réplica dos registros dos aparelhos (ADR-0005, ADR-0050): uma tabela para todas as entidades, com o registro
 * inteiro em `dados` e, em colunas, só o que o sync compara e filtra. Instantes em ms, como no aparelho.
 */
export const registros = pgTable(
  'registros',
  {
    tabela: text('tabela').notNull(),
    id: text('id').notNull(),
    dados: jsonb('dados').$type<Record<string, unknown>>().notNull(),
    updatedAt: bigint('updated_at', { mode: 'number' }).notNull(),
    deviceId: text('device_id').notNull(),
    deletedAt: bigint('deleted_at', { mode: 'number' }),
    /** Ordem de gravação no servidor; renovado a cada escrita aceita. O pull lê por ele. */
    cursor: bigserial('cursor', { mode: 'number' }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.tabela, t.id] }),
    uniqueIndex('registros_cursor_idx').on(t.cursor),
  ],
)

/**
 * Inscrições de Web Push dos aparelhos (ADR-0052), com no máximo um aviso agendado por inscrição: o horário em ms
 * (`null` = nada agendado) e a URL que a notificação abre.
 */
export const inscricoesPush = pgTable('inscricoes_push', {
  endpoint: text('endpoint').primaryKey(),
  p256dh: text('p256dh').notNull(),
  auth: text('auth').notNull(),
  agendadoPara: bigint('agendado_para', { mode: 'number' }),
  url: text('url'),
  atualizadaEm: timestamp('atualizada_em', { withTimezone: true }).notNull().defaultNow(),
})
