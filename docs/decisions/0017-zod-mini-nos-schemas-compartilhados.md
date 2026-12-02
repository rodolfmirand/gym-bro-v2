# ADR-0017: Zod Mini nos schemas compartilhados

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Claude (delegado)
- **Relacionadas:** ADR-0004, ADR-0005

## Contexto

O `packages/shared` guarda os tipos e schemas usados pelo app e pela API (respostas da API agora; dados de
treino e sincronização depois). O app é mobile-only e precisa abrir rápido em rede ruim. Na Sprint 0, o bundle
inicial do app ficou em 134 KB gzip, e o Zod clássico respondia por cerca de 40 KB disso, mesmo usando poucos
schemas, porque a API encadeada (`z.string().min(1)`) não permite remover o que não é usado.

## Decisão

- Os schemas do `packages/shared` usam **Zod Mini** (`import * as z from 'zod/mini'`), a variante funcional do
  Zod 4 (`z.string().check(z.minLength(1))`, `z.optional(...)`), que permite tree-shaking.
- A regra vale para todo código que roda no app web. A API pode importar os mesmos schemas.
- Com a troca, o bundle inicial caiu de 134 KB para 115 KB gzip.

## Alternativas consideradas

- **Zod clássico:** API mais conhecida, mas cerca de 20 KB gzip a mais no app sem ganho para o usuário.
- **Valibot:** tamanho parecido com o Zod Mini, mas seria uma segunda biblioteca para aprender e o ecossistema
  (ex.: integração com o Drizzle) é menor.
- **Só tipos TypeScript, sem validação em runtime:** menor bundle, mas a sincronização precisa validar dados que
  vêm da rede e do IndexedDB.

## Consequências

- Positivas: app menor e mais rápido de abrir; um só jeito de validar no app e na API.
- Negativas: a sintaxe funcional é mais verbosa e menos comum em exemplos da internet.

## Pendências

- Reavaliar o tamanho do bundle quando entrarem o Dexie (Sprint 1) e os gráficos (Sprint 4).
