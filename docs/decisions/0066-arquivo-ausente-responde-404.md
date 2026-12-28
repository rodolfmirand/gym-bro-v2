# ADR-0066: Arquivo ausente em `/assets` responde 404

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Claude (proposta); aprovado pelo usuário
- **Relacionadas:** ADR-0062, ADR-0063

## Contexto

As rotas do app abrem o `index.html` quando não há arquivo com aquele nome (ADR-0063). A regra vale também para
`/assets/*`. Logo após uma publicação, por um ou dois minutos, um servidor pode já ter o `sw.js` novo e ainda não ter os
arquivos novos. Ele responde com o `index.html`, status 200 e cache de 1 ano, e o service worker guarda esse HTML como
se fosse o código do app. Isso aconteceu em testes de mais de uma publicação de 2026-12-28: a versão instalada ficou quebrada.

## Decisão

- Um script pequeno (`apps/web/worker.js`) roda **só em `/assets/*`**: se a resposta for HTML, devolve **404** sem
  cache. As outras rotas continuam sem código de servidor.
- Com o 404, a instalação da versão nova falha inteira: o celular continua com a anterior e tenta de novo depois.

## Alternativas consideradas

- **Página 404 com o conteúdo do app:** dispensa o script, mas os endereços internos responderiam 404 e o cache de 1 ano
  valeria também para o arquivo ausente.
- **Conferir o conteúdo no service worker:** pede trocar o service worker gerado por um escrito à mão.

## Consequências

- Positivas: uma atualização feita no meio da publicação não quebra o app.
- Negativas: os arquivos de `/assets` passam pelo script, que tem limite diário no plano gratuito (100 mil pedidos),
  muito acima do uso de uma pessoa.
