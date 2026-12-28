# ADR-0063: Worker só com arquivos estáticos, publicado pelo GitHub

- **Status:** Aceita (alterada por ADR-0066)
- **Data:** 2026-12-28
- **Decisores:** Usuário (conectar o GitHub, manter o Worker, trocar o subdomínio); Claude (configuração)
- **Relacionadas:** ADR-0062

## Contexto

O ADR-0062 previa um projeto no Cloudflare Pages, publicado da máquina local. Ao conectar o repositório do GitHub, o
painel da Cloudflare criou um **Worker** (`gym-bro-v2`), que também serve sites estáticos de graça. O primeiro build
compilou, mas a publicação falhou: sem configuração na raiz do monorepo, o Wrangler não sabe o que publicar.

## Decisão

- O app fica no Worker `gym-bro-v2`, só com arquivos estáticos e sem código de servidor.
- A configuração fica em `wrangler.jsonc`, na raiz: publica `apps/web/dist`, e as rotas do app abrem o `index.html`.
- **Cada push na `main` publica o app**: a Cloudflare roda `pnpm run build` e `npx wrangler deploy`.
- `pnpm publicar` continua como alternativa manual, da máquina local.
- Endereço: `gym-bro-v2.<subdomínio>.workers.dev`. O usuário troca o subdomínio da conta **antes** da primeira
  publicação, para o nome do e-mail não aparecer. Os endereços de prévia ficam desligados.
- As regras de cache em `apps/web/public/_headers` continuam as mesmas.

Do ADR-0062 muda só a parte de hospedagem. O app sem servidor e com os dados só no aparelho continua valendo.

## Alternativas consideradas

- **Recriar como Pages:** funciona, mas pede refazer a conexão com o GitHub sem ganho para o app.
- **Só o deploy manual:** dá mais controle, mas é fácil esquecer de publicar e exige login na máquina.

## Consequências

- Positivas: publicar é só dar push; a configuração fica versionada.
- Negativas / riscos:
  - um push com erro vai direto para o app; typecheck e testes precisam passar antes, porque o build não os roda;
  - trocar o subdomínio ou o nome do Worker depois de instalar o app faz ele abrir vazio.
