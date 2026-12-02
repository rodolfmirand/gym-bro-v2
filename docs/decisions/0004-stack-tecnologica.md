# ADR-0004: Stack tecnológica (API própria leve em vez de BaaS)

- **Status:** Proposta
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta)
- **Relacionadas:** ADR-0003, ADR-0005

## Contexto

O usuário pediu um **BaaS self-hosted**, TypeScript ponta a ponta e monorepo. Ao mesmo tempo exigiu Postgres,
tudo na Railway e até US$ 5/mês (ADR-0003). Essas restrições não fecham juntas:

- **Supabase self-hosted** roda cerca de 10 containers e precisa de alguns GB de RAM; estoura o orçamento sozinho.
- **PocketBase** é leve, mas usa SQLite, não Postgres.
- Nenhum BaaS resolve o requisito mais difícil, que é o offline-first com sincronização (ADR-0005).

Esta proposta contraria o pedido original (BaaS) e por isso aguarda confirmação do usuário.

## Decisão (proposta)

Um único serviço de aplicação na Railway + o Postgres da Railway.

| Camada | Escolha |
|---|---|
| Frontend | React + Vite + TypeScript, `vite-plugin-pwa` (Workbox) |
| UI | Tailwind CSS + componentes próprios; Motion para animações |
| Dados locais | Dexie (IndexedDB) com `useLiveQuery` |
| Gráficos | Recharts |
| API | Hono (Node) + Drizzle ORM + PostgreSQL; o mesmo serviço serve o frontend estático |
| Validação | Zod, com schemas compartilhados entre front e back |
| Monorepo | pnpm workspaces: `apps/web`, `apps/api`, `packages/shared` |

A suspensão por inatividade (*serverless*) da Railway fica ligada no serviço da API.

## Alternativas consideradas

- **Supabase self-hosted:** custo de RAM incompatível com o orçamento.
- **PocketBase:** barato e com painel admin, mas usa SQLite em vez de Postgres.
- **Hasura / Directus / Appwrite:** mais pesados que uma API mínima e não resolvem o sync offline.
- **Next.js / meta-framework full-stack:** SSR não traz ganho para um PWA offline-first e aumenta o consumo de memória.

## Consequências

- Positivas: custo estimado de US$ 3–5/mês de uso, coberto pela franquia do plano Hobby; controle total do sync.
- Negativas: não há painel administrativo pronto; o CRUD e o sync são código nosso.

## Pendências

- Confirmação do usuário para trocar BaaS por API própria.
