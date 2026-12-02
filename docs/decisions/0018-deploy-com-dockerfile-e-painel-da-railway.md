# ADR-0018: Deploy com Dockerfile e configuração no painel da Railway

- **Status:** Aceita (alterada por ADR-0020)
- **Data:** 2026-12-02
- **Decisores:** Claude (delegado)
- **Relacionadas:** ADR-0003, ADR-0004, ADR-0006

## Contexto

O app roda como um único serviço na Railway (API + build do app web) com um Postgres da Railway, dentro de
US$ 5/mês (ADR-0003). O projeto é um monorepo pnpm 12, que o builder automático da Railway (Railpack) nem sempre
detecta do jeito certo. A Railway também descontinuou a configuração por arquivo (`railway.json` /
config-as-code), com prazo final em 2026-12-01.

## Decisão

- O build e a execução ficam num **`Dockerfile` na raiz**, em dois estágios: o primeiro instala tudo e roda
  `pnpm build`; o segundo instala só as dependências de produção da API e copia `apps/api/dist`,
  `apps/api/drizzle` e `apps/web/dist`. Roda como usuário `node`, com `NODE_ENV=production`.
- A configuração do serviço é feita **no painel da Railway** e documentada em [`docs/deploy.md`](../deploy.md):
  variáveis `DATABASE_URL` e `GYMBRO_API_KEY`, healthcheck em `/api/saude`, suspensão por inatividade
  (*serverless*) ligada e reinício em caso de falha.
- As migrations do banco rodam na subida do serviço.
- A rota de saúde é `/api/saude` (pública, sem chave); ela informa a versão e o estado do banco.
- Para desenvolvimento local, o `compose.yaml` sobe um Postgres 17 na porta 5433.

## Alternativas consideradas

- **`railway.json` (config-as-code):** descontinuado pela Railway.
- **Railpack/Nixpacks automático:** menos controle sobre o monorepo e sobre o que vai para a imagem final.
- **Dois serviços (app estático + API):** dobra o custo fixo e exige CORS, sem ganho para um app pessoal.

## Consequências

- Positivas: o mesmo build roda igual na máquina e na Railway (testado localmente: cerca de 70 MB de RAM
  parado); sem dependência de detecção automática.
- Negativas: a configuração do painel não fica versionada no Git; `docs/deploy.md` precisa ser mantido em dia.
  A imagem tem cerca de 570 MB (pode ser reduzida depois, se o custo de build pesar).
