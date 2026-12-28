# ADR-0062: App só local, hospedado no Cloudflare Pages

- **Status:** Aceita (alterada por ADR-0063 e ADR-0064)
- **Data:** 2026-12-28
- **Decisores:** Usuário (sair da Railway, dados só no celular, Cloudflare Pages); Claude (forma de fazer)
- **Relacionadas:** ADR-0002, ADR-0003, ADR-0004, ADR-0005, ADR-0006, ADR-0008, ADR-0009, ADR-0018, ADR-0020, ADR-0050,
  ADR-0052, ADR-0053, ADR-0058

## Contexto

O trial da Railway está acabando e o usuário não quer pagar um servidor. O app já é local-first (ADR-0005): o servidor
só serve para sincronizar aparelhos, avisar o fim do descanso por push e entregar os arquivos do app. O usuário treina
com um aparelho só e quer os dados guardados no celular.

## Decisão

### Sem servidor
- Saem a API, o Postgres, a sincronização, a chave de acesso e a Web Push. O código fica no histórico do Git.
- Os dados vivem **só no IndexedDB do aparelho**. A cópia de segurança é o arquivo de **Exportar dados** (ADR-0053).
- O fim do descanso avisa como no ADR-0040: vibração e som com o app aberto, notificação local em segundo plano quando
  o Android deixa o app rodar.
- O modelo de dados não muda. `updatedAt`, `deletedAt` e `deviceId` continuam nos registros: custam pouco e deixam uma
  sincronização futura possível. A tabela local `filaSync` sai (banco local versão 8).
- A regra de um só programa ativo nas leituras continua (ADR-0058). Sai só a correção que rodava depois do sync.

### Hospedagem
- O app é um site estático no **Cloudflare Pages** (plano gratuito), no projeto `gymceratops`.
- O deploy é feito da máquina local, sem conectar o GitHub: `pnpm publicar` faz o build e envia `apps/web/dist` pelo
  Wrangler. Passo a passo em [`docs/deploy.md`](../deploy.md).
- O cache fica em `apps/web/public/_headers`: arquivos com hash por 1 ano; o resto é revalidado sempre.

### Dados atuais
- Não há migração. O endereço muda, então o app abre vazio no Cloudflare. O usuário decidiu recomeçar, porque só tem
  uma semana de treino registrada.

### Situação dos ADRs anteriores
- **Substituídos:** 0003 (Railway), 0006 (chave), 0018 e 0020 (deploy), 0050 (sincronização) e 0052 (push).
- **Alterados:** 0002 (dados em mais de um dispositivo), 0004 (API e banco), 0005 (sync), 0008 (reforço por push), 0009
  (sync no MVP) e 0058 (correção depois do sync).

## Alternativas consideradas

- **Pagar o plano Hobby da Railway:** mantém tudo, mas custa US$ 5/mês por algo que o usuário não usa.
- **GitHub Pages:** também gratuito, mas o app ficaria num subcaminho (`/gym-bro-v2/`) e pediria ajuste de rotas,
  manifest e service worker.
- **APK com Capacitor:** notificações nativas e sem hospedagem, mas dá bem mais trabalho. Pode voltar se o aviso do
  descanso em segundo plano fizer falta.

## Consequências

- Positivas: custo zero, menos código e nenhum serviço para manter.
- Negativas / riscos:
  - perder o celular ou limpar os dados do navegador apaga tudo o que não foi exportado;
  - **ainda não dá para importar o arquivo exportado**; a importação ganha prioridade no backlog;
  - uma ficha montada no PC (ADR-0055) fica só no PC;
  - mudar o endereço do app de novo abre o app vazio.
