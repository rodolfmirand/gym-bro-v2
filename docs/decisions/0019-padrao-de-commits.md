# ADR-0019: Padrão de commits

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário (escopo obrigatório, sem co-autor, em inglês); Claude (delegado: ferramentas e lista de escopos)
- **Relacionadas:** ADR-0001, ADR-0004

## Contexto

O histórico do Git é o registro do que mudou e quando. O usuário quer um padrão único de mensagens de commit:
organizado por escopo, sem linhas de co-autoria e em inglês. Parte dos commits é feita pelo Claude Code, que por
padrão adiciona um trailer `Co-Authored-By`.

## Decisão

- Mensagens seguem **Conventional Commits** em **inglês**: `tipo(escopo): descrição`, com a descrição no
  imperativo e em minúsculas (ex.: `feat(web): add rest timer to workout screen`).
- **Escopo obrigatório**, de uma lista fechada:

  | Escopo | Área |
  |---|---|
  | `web` | app React (`apps/web`) |
  | `api` | API Hono (`apps/api`) |
  | `shared` | tipos e schemas compartilhados (`packages/shared`) |
  | `db` | schema, migrations e banco |
  | `ui` | tema, ícones e componentes base |
  | `pwa` | manifest, service worker, offline |
  | `sync` | sincronização entre dispositivos |
  | `docs` | README, guias e sprints |
  | `adr` | registros de decisão |
  | `deps` | dependências |
  | `infra` | Docker, Railway, deploy |
  | `tooling` | configs de build, lint, format, hooks, Claude Code |
  | `release` | versão e changelog |

- **Sem co-autor:** nenhum trailer `Co-authored-by`.
- Aplicação:
  - `commitlint` (`commitlint.config.js`, com `@commitlint/config-conventional`) roda no hook `commit-msg`
    instalado pelo **husky** (`pnpm install` instala o hook pelo script `prepare`).
  - Regras próprias: bloqueia trailer de co-autoria e letras acentuadas no cabeçalho (sinal de texto em PT-BR).
  - `.claude/settings.json` desliga a atribuição automática do Claude Code em commits e PRs.
- Escopo novo: adicionar em `commitlint.config.js` e nesta tabela (sem precisar de ADR novo).

## Alternativas consideradas

- **Sem verificação, só convenção escrita:** fácil de esquecer, principalmente com commits gerados por ferramenta.
- **Escopo livre:** o histórico perde a organização por área que o usuário pediu.
- **lefthook / simple-git-hooks:** funcionam, mas o husky não precisa de binário nativo nem de script de
  instalação liberado no pnpm (`allowBuilds`).

## Consequências

- Positivas: histórico consistente e filtrável por área (`git log --grep "(api)"`); commits do Claude Code seguem
  o mesmo padrão.
- Negativas: a checagem de inglês é heurística (texto em português sem acento passa). O hook pode ser pulado com
  `--no-verify`; não há checagem no CI por enquanto.
