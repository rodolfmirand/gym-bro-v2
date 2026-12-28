# Gymceratops

PWA pessoal de treino de musculação e powerlifting: fichas, séries, recordes e progresso, funcionando offline.

- Decisões do projeto: [`docs/decisions/`](docs/decisions/README.md)
- Planejamento em sprints: [`docs/sprints/`](docs/sprints/README.md)
- Deploy na Cloudflare: [`docs/deploy.md`](docs/deploy.md)

## Estrutura

| Pasta | O que é |
|---|---|
| `apps/web` | App React + Vite (PWA), mobile-only |
| `packages/shared` | Modelo de dados (Zod Mini) e cálculos de treino |

## Rodar localmente

Requisitos: Node 22.18+ e pnpm 12.

```powershell
pnpm install
```

```powershell
pnpm dev
```

O app abre em http://localhost:5173. O service worker (offline) só existe no build de produção. Para testar como em
produção:

```powershell
pnpm build
```

```powershell
pnpm preview
```

e abra http://localhost:4173.

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm dev` | App em modo desenvolvimento |
| `pnpm build` | Build do app |
| `pnpm preview` | Serve o build localmente |
| `pnpm publicar` | Build e deploy manual na Cloudflare |
| `pnpm test` | Testes dos cálculos e do modelo |
| `pnpm typecheck` | Checagem de tipos em todos os pacotes |
| `pnpm format` | Formata o código com Prettier |

Commits seguem Conventional Commits em inglês, com escopo (ex.: `feat(web): add rest timer`); o hook
`commit-msg` confere o padrão. Veja o [ADR-0019](docs/decisions/0019-padrao-de-commits.md).
