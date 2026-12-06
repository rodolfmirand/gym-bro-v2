import { defineConfig } from 'vitest/config'

// Os testes usam o mesmo Postgres (DATABASE_URL_TESTE) e aplicam as migrations: um arquivo de cada vez.
export default defineConfig({ test: { fileParallelism: false } })
