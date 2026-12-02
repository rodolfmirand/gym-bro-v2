# Sprint 1 — Modelo de dados e biblioteca de exercícios

**Objetivo:** definir o modelo de dados local-first que sustenta todo o app e entregar a biblioteca de exercícios.

**Entrega:** aba de exercícios com busca, filtros, variações e exercícios personalizados, funcionando offline.

**Status:** concluída em 2026-12-02 (biblioteca com 96 exercícios, ícones de músculo e equipamento, exercícios
personalizados e equipamento em Ajustes; ADR-0023 a ADR-0027)

## Tarefas

- [x] **S1.0 — Navegação com Treinar no centro** · `P` · ADR-0021, ADR-0022
  - Pedido depois do teste da Sprint 0: a aba principal (Treinar) fica no meio da barra inferior, em destaque.
  - Abas só com ícone, sem texto (ADR-0022).
  - **Pronto quando:** no celular, Treinar aparece no centro, maior e em ouro, e as abas mostram só os ícones.

- [x] **S1.1 — Modelo de dados** · `G` · ADR-0005, ADR-0007, ADR-0023
  - Schemas Zod em `packages/shared` para: grupo muscular, exercício, variação, programa, dia de treino,
    exercício prescrito, sessão, série executada e configurações.
  - Todo registro tem `id` (UUID v7 gerado no cliente), `createdAt`, `updatedAt`, `deletedAt` e `deviceId`.
  - Registrar o modelo num ADR novo.
  - **Pronto quando:** o ADR do modelo está escrito e os tipos compilam.

- [x] **S1.2 — Banco local (Dexie)** · `M` · ADR-0005
  - Schema Dexie com índices; camada de repositório (criar, editar, soft delete, listar).
  - Toda escrita atualiza `updatedAt` e entra na fila de sync (a fila só é enviada na Sprint 5).
  - **Pronto quando:** dados criados continuam lá depois de fechar o app e reabrir offline.

- [x] **S1.3 — Seed da biblioteca** · `G` · ADR-0007, ADR-0024
  - Cerca de 100 exercícios em PT-BR, cobrindo musculação e os três levantamentos do powerlifting.
  - Variações ligadas ao exercício principal (ex.: supino pausado → supino reto).
  - Músculos primários e secundários e equipamento de cada um.
  - Modo de carga padrão de cada exercício (ex.: halteres → por lado), ADR-0024.
  - **Pronto quando:** o usuário revisa a lista e aprova nomes e grupos musculares.

- [x] **S1.4 — Tela da biblioteca** · `M` · ADR-0025, ADR-0026
  - Lista com busca por nome; filtros por grupo muscular e equipamento.
  - Grade de grupos musculares com ícone; o filtro de equipamento aparece dentro do grupo, e cada exercício mostra
    o ícone do equipamento (pedido do usuário, ADR-0025, ADR-0026).
  - Detalhe do exercício: músculos, variações e (a partir da Sprint 4) histórico.
  - **Pronto quando:** dá para achar qualquer exercício em poucos toques.

- [x] **S1.5 — Exercícios e variações personalizados** · `M` · ADR-0007, ADR-0027
  - Criar, editar e arquivar exercício próprio ou variação de um existente.
  - **Pronto quando:** um exercício criado aparece na busca e pode ser usado numa ficha.

- [x] **S1.6 — Equipamento** · `P` · ADR-0007
  - Em Ajustes: peso da barra (padrão 20 kg) e anilhas disponíveis em kg (com quantidade).
  - **Pronto quando:** as configurações persistem e ficam disponíveis para a calculadora de anilhas.
