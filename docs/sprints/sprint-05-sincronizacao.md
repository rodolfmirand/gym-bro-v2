# Sprint 5 — Sincronização entre dispositivos

**Objetivo:** os mesmos dados no celular e no navegador, sem perder o funcionamento offline.

**Entrega:** registrar um treino no celular e vê-lo no navegador do computador depois do sync.

**Status:** concluída em 2026-12-06 (tabela de registros no Postgres, push e pull com a última escrita vencendo,
sync no cliente com gatilhos e indicador de status, primeiro sync de aparelho novo e checklist de conflito em
[`docs/teste-de-conflito.md`](../teste-de-conflito.md))

## Tarefas

- [x] **S5.1 — Tabelas no Postgres** · `M` · ADR-0004, ADR-0005, ADR-0050
  - Tabela Drizzle `registros` com o registro em JSON e `updatedAt`, `deletedAt`, `deviceId` e um cursor de alteração
    em colunas (ADR-0050: uma tabela única no lugar de uma por entidade).
  - **Pronto quando:** as migrations rodam na Railway.

- [x] **S5.2 — Endpoints de sync** · `G` · ADR-0005, ADR-0006, ADR-0050
  - `POST /api/sync/push`: recebe alterações; vence a última escrita por registro; exclusões como soft delete.
  - `GET /api/sync/pull?desde=<cursor>`: devolve o que mudou desde o cursor.
  - Validação com os schemas Zod compartilhados; protegidos pela chave.
  - **Pronto quando:** push e pull funcionam com dados de teste, incluindo conflito e exclusão.

- [x] **S5.3 — Sync no cliente** · `G` · ADR-0005, ADR-0050
  - Envio da fila de alterações; aplicação do pull no Dexie.
  - Gatilhos: abrir o app, voltar a conexão, finalizar o treino e um botão manual.
  - Indicador discreto de status (sincronizado, pendente, erro).
  - **Pronto quando:** alterações feitas offline sobem sozinhas quando a internet volta.

- [x] **S5.4 — Novo dispositivo** · `M` · ADR-0050
  - Primeiro sync de um dispositivo vazio baixa tudo; dispositivo com dados locais e servidor vazio sobe tudo.
  - **Pronto quando:** instalar no navegador do computador, digitar a chave e ver todo o histórico.

- [x] **S5.5 — Teste de conflito** · `P` · ADR-0050
  - Checklist manual com dois dispositivos: editar o mesmo treino offline nos dois e conferir que vence a última edição.
  - **Pronto quando:** o checklist passa e está em `docs/`.
