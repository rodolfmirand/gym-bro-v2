import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

declare const __VERSAO_API__: string | undefined

const aqui = dirname(fileURLToPath(import.meta.url))

/** Configuração lida das variáveis de ambiente (ver `docs/deploy.md`). */
export const config = {
  porta: Number(process.env.PORT ?? 3000),
  producao: process.env.NODE_ENV === 'production',
  versao: typeof __VERSAO_API__ === 'string' ? __VERSAO_API__ : 'dev',
  /** Chave de sincronização (ADR-0006). Sem ela, as rotas protegidas respondem 503. */
  chave: process.env.GYMBRO_API_KEY?.trim() || null,
  urlBanco: process.env.DATABASE_URL?.trim() || null,
  /** Build do app web. `src/` e `dist/` ficam no mesmo nível, então o caminho vale para os dois. */
  pastaWeb: resolve(process.env.GYMBRO_WEB_DIST ?? resolve(aqui, '../../web/dist')),
  pastaMigrations: resolve(aqui, '../drizzle'),
}
