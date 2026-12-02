import { pgTable, text, timestamp } from 'drizzle-orm/pg-core'

// Tabelas de domínio entram na Sprint 5 (sincronização). Por enquanto só metadados do servidor,
// para validar o pipeline de migrations (S0.6).
export const servidorMeta = pgTable('servidor_meta', {
  chave: text('chave').primaryKey(),
  valor: text('valor').notNull(),
  atualizadoEm: timestamp('atualizado_em', { withTimezone: true }).notNull().defaultNow(),
})
