# ADR-0008: Timer de descanso confiável no Android

- **Status:** Aceita (alterada por ADR-0062)
- **Data:** 2026-12-02
- **Decisores:** Usuário (requisito); Claude (proposta: implementação); Usuário (aceitou em 2026-12-02)
- **Relacionadas:** ADR-0005, ADR-0009

## Contexto

O MVP exige timer de descanso **automático e por exercício**, com notificação no fim. No Android, o navegador
pausa o JavaScript de PWAs em segundo plano ou com a tela bloqueada, e um `setInterval` comum atrasa.

## Decisão

- O timer inicia sozinho ao marcar a série como concluída, com o tempo configurado no exercício.
- O tempo é calculado pelo **horário de término** salvo, não por contagem, então nunca "atrasa".
- Durante o treino, a tela fica acesa via **Screen Wake Lock API**.
- No fim: vibração (`navigator.vibrate`), som e notificação local.
- Reforço com internet: o app agenda no servidor uma **Web Push** (VAPID) para o horário de término,
  que chega mesmo com o app em segundo plano.

## Alternativas consideradas

- **Notification Triggers (agendamento local):** API descontinuada no Chrome.
- **Só push do servidor:** não funciona sem internet.

## Consequências

- Positivas: funciona offline com a tela acesa; com internet, funciona até com o app em segundo plano.
- Negativas: offline e com a tela bloqueada manualmente, o aviso pode atrasar até o app voltar ao primeiro plano.
  A push exige que a API acorde do modo de suspensão a tempo.
