# Sprint 0 — Fundação e deploy

**Objetivo:** ter o esqueleto do projeto rodando ponta a ponta: monorepo, PWA instalável, API, banco e deploy na Railway.

**Entrega:** abrir a URL da Railway no Android, instalar o app com o ícone do GymBro e navegar pelas abas vazias, inclusive offline.

**Status:** em revisão (S0.1–S0.6 e S0.8 implementadas; S0.7 depende do deploy na sua conta da Railway)

## Tarefas

- [ ] **S0.1 — Monorepo** · `P` · ADR-0004
  - pnpm workspaces com `apps/web`, `apps/api` e `packages/shared`; TypeScript estrito; scripts `dev`, `build`, `typecheck` na raiz.
  - Lint/format mínimo (velocidade primeiro, ADR-0002).
  - **Pronto quando:** `pnpm install && pnpm build` funciona na raiz.

- [ ] **S0.2 — App web base** · `M` · ADR-0004, ADR-0010
  - Vite + React + TypeScript + Tailwind; roteamento.
  - Layout mobile-only com navegação inferior: **Treinar**, **Fichas**, **Histórico**, **Progresso**, **Ajustes**.
  - Telas vazias com estado vazio simples.
  - **Pronto quando:** dá para navegar pelas 5 abas no celular.

- [ ] **S0.3 — Tema, ícones e componentes base** · `M` · ADR-0010, ADR-0014, ADR-0016
  - Tokens da paleta (fundo `#111111`, ouro `#FFC21A`, cards, textos, alerta) só em dark mode.
  - Ícones: `unplugin-icons` + `@iconify-json/ph`; arquivo central `src/ui/icones.ts` com nomes semânticos;
    bold como padrão e fill nos estados ativos (ex.: aba atual da navegação inferior).
  - Componentes base com alvos de toque grandes: botão, botão de ícone (área ≥ 48 px), card, stepper +/−,
    campo numérico, folha inferior (bottom sheet).
  - Logo `logo-ouro.svg` no topo.
  - **Pronto quando:** existe uma página interna de componentes e ícones para revisar visual e tamanho de toque.

- [ ] **S0.4 — PWA instalável** · `M` · ADR-0005, ADR-0013, ADR-0014
  - `vite-plugin-pwa` com manifest (nome, ícones de `docs/assets/icone/pwa/`, `theme_color` e `background_color` `#111111`, `display: standalone`).
  - Service worker com precache de todo o app (funciona sem internet).
  - Pedir `navigator.storage.persist()` na primeira abertura.
  - Aviso de "nova versão disponível" para atualizar.
  - **Pronto quando:** o Chrome do Android oferece instalar; o app abre em modo avião.

- [ ] **S0.5 — API base** · `M` · ADR-0004, ADR-0006
  - Hono em Node: rota `GET /api/saude`; serve o build do `apps/web` como estático, com fallback para o SPA.
  - Middleware que exige a chave secreta (variável `GYMBRO_API_KEY`) em `/api/*`, exceto `/api/saude`.
  - **Pronto quando:** `/api/saude` responde; rota protegida responde 401 sem a chave.

- [ ] **S0.6 — Banco e migrations** · `P` · ADR-0003, ADR-0004
  - Drizzle configurado para o Postgres; comando de migration; migrations rodam no start do serviço.
  - Ainda sem tabelas de domínio (entram na Sprint 5).
  - **Pronto quando:** `/api/saude` informa que o banco está conectado.

- [ ] **S0.7 — Deploy na Railway** · `M` · ADR-0003, ADR-0018
  - Serviço único (web + API) + Postgres da Railway; build pelo monorepo.
  - Suspensão por inatividade (*serverless*) ligada no serviço.
  - `docs/deploy.md` com o passo a passo e as variáveis de ambiente.
  - **Pronto quando:** a URL pública abre o app e o custo previsto fica dentro de US$ 5/mês.

- [ ] **S0.8 — Ajustes: chave de sincronização** · `P` · ADR-0006
  - Tela em Ajustes para digitar a chave e testar a conexão com a API; chave salva localmente.
  - **Pronto quando:** a tela mostra "conectado" com a chave certa e erro com a errada.
