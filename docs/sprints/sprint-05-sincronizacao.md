# Sprint 5 — Sincronização entre dispositivos

**Objetivo:** os mesmos dados no celular e no navegador, sem perder o funcionamento offline.

**Entrega:** registrar um treino no celular e vê-lo no navegador do computador depois do sync.

**Status:** não iniciada

## Tarefas

- [ ] **S5.1 — Tabelas no Postgres** · `M` · ADR-0004, ADR-0005
  - Tabelas Drizzle espelhando o modelo da S1.1, com `updatedAt`, `deletedAt`, `deviceId` e um cursor de alteração.
  - **Pronto quando:** as migrations rodam na Railway.

- [ ] **S5.2 — Endpoints de sync** · `G` · ADR-0005, ADR-0006
  - `POST /api/sync/push`: recebe alterações; vence a última escrita por registro; exclusões como soft delete.
  - `GET /api/sync/pull?desde=<cursor>`: devolve o que mudou desde o cursor.
  - Validação com os schemas Zod compartilhados; protegidos pela chave.
  - **Pronto quando:** push e pull funcionam com dados de teste, incluindo conflito e exclusão.

- [ ] **S5.3 — Sync no cliente** · `G` · ADR-0005
  - Envio da fila de alterações; aplicação do pull no Dexie.
  - Gatilhos: abrir o app, voltar a conexão, finalizar o treino e um botão manual.
  - Indicador discreto de status (sincronizado, pendente, erro).
  - **Pronto quando:** alterações feitas offline sobem sozinhas quando a internet volta.

- [ ] **S5.4 — Novo dispositivo** · `M`
  - Primeiro sync de um dispositivo vazio baixa tudo; dispositivo com dados locais e servidor vazio sobe tudo.
  - **Pronto quando:** instalar no navegador do computador, digitar a chave e ver todo o histórico.

- [ ] **S5.5 — Teste de conflito** · `P`
  - Checklist manual com dois dispositivos: editar o mesmo treino offline nos dois e conferir que vence a última edição.
  - **Pronto quando:** o checklist passa e está em `docs/`.
