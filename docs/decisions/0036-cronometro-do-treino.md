# ADR-0036: Cronômetro do treino

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário (pediu a funcionalidade); Claude (detalhes)
- **Relacionadas:** ADR-0005, ADR-0008, ADR-0009, ADR-0023

## Contexto

O usuário pediu um tempo de treino: ao iniciar um treino, começa um cronômetro, só para registrar quanto tempo o
treino durou. A `Sessao` já guarda `iniciadaEm` e `terminadaEm` (ADR-0023), e o resumo da S3.6 já mostra a
duração. Faltava o cronômetro visível durante o treino.

## Decisão

- Entra no MVP como a tarefa **S3.7 — Cronômetro do treino** (Sprint 3).
- **O cronômetro começa ao iniciar a sessão** (S3.1) e para ao finalizar (S3.6).
- O tempo é calculado como agora menos `iniciadaEm`, e não por contagem. Ele continua certo com o app fechado,
  a tela bloqueada ou o celular reiniciado, como o timer de descanso (ADR-0008). Não há campo novo no banco.
- **Onde aparece:**
  - no topo da tela de execução (S3.2), no formato `mm:ss`, que vira `h:mm:ss` depois de uma hora;
  - no card do treino em andamento da aba Treinar.
- **Só registro:** sem pausa, sem meta de tempo e sem alertas. A duração final é `terminadaEm − iniciadaEm` e
  aparece no resumo (S3.6) e no histórico.
- É diferente do timer de descanso (ADR-0008), que conta o descanso entre séries.

## Alternativas consideradas

- **Cronômetro com pausa:** o usuário pediu só o registro do tempo, e a pausa complicaria a duração.
- **Mostrar a duração só no resumo final:** já estava previsto, mas não mostra o tempo durante o treino.

## Consequências

- Positivas:
  - O usuário vê quanto tempo está treinando.
  - A duração fica salva sem depender de o app ficar aberto.
- Negativas: uma sessão esquecida aberta acumula tempo até ser finalizada. A S3.6 pode permitir corrigir o fim.
