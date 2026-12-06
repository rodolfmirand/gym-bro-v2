# Gymceratops

PWA pessoal de treino de musculação e powerlifting: fichas, séries, recordes e progresso, funcionando offline.

- Decisões do projeto: [`docs/decisions/`](docs/decisions/README.md)
- Planejamento em sprints: [`docs/sprints/`](docs/sprints/README.md)
- Deploy na Railway: [`docs/deploy.md`](docs/deploy.md)

## Estrutura

| Pasta | O que é |
|---|---|
| `apps/web` | App React + Vite (PWA), mobile-only |
| `apps/api` | API Hono + Drizzle; em produção também serve o build do `apps/web` |
| `packages/shared` | Tipos e schemas (Zod Mini) usados pelo app e pela API |

## Rodar localmente

Requisitos: Node 22.18+, pnpm 12 e Docker (para o Postgres).

```powershell
pnpm install
```

```powershell
pnpm db:subir
```

Copie `apps/api/.env.exemplo` para `apps/api/.env` e troque a chave. Depois:

```powershell
pnpm dev
```

- App: http://localhost:5173 (o Vite repassa `/api` para a API)
- API: http://localhost:3000/api/saude

O service worker (offline) só existe no build de produção. Para testar como em produção:

```powershell
pnpm build
```

```powershell
pnpm start:local
```

e abra http://localhost:3000.

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm dev` | App e API em modo desenvolvimento |
| `pnpm build` | Build do app e da API |
| `pnpm typecheck` | Checagem de tipos em todos os pacotes |
| `pnpm db:gerar --name <nome>` | Gera uma migration a partir de `apps/api/src/banco/schema.ts` |
| `pnpm format` | Formata o código com Prettier |

Commits seguem Conventional Commits em inglês, com escopo (ex.: `feat(web): add rest timer`); o hook
`commit-msg` confere o padrão. Veja o [ADR-0019](docs/decisions/0019-padrao-de-commits.md).
