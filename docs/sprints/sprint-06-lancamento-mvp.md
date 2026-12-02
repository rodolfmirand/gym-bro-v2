# Sprint 6 — Polimento e lançamento do MVP

**Objetivo:** fechar o MVP: completar o timer com push, revisar a experiência e corrigir o que aparecer no uso real.

**Entrega:** MVP usado por uma semana inteira de treino (segunda a sábado) sem bloqueios.

**Status:** não iniciada

## Tarefas

- [ ] **S6.1 — Push no fim do descanso** · `M` · ADR-0008
  - Web Push (VAPID): o app agenda no servidor a notificação para o horário de término do descanso.
  - Cancelar ao pular ou ajustar o timer; sem internet, continua só o aviso local.
  - **Pronto quando:** com internet e o app em segundo plano, a notificação chega no fim do descanso.

- [ ] **S6.2 — Revisão de UX** · `M` · ADR-0010
  - Estados vazios, mensagens de erro, confirmações de exclusão, contraste (WCAG AA) e tamanho de toque.
  - Feedbacks que seriam do mascote (PR, fim de descanso, treino pulado) com UI simples (ADR-0012).
  - **Pronto quando:** o usuário passa pelas telas principais sem dúvidas.

- [ ] **S6.3 — Qualidade do PWA** · `P`
  - Auditoria Lighthouse (PWA, performance, acessibilidade); conferir offline completo e atualização de versão.
  - **Pronto quando:** sem problemas críticos na auditoria.

- [ ] **S6.4 — Backup manual (sugestão)** · `P` · ADR-0003
  - Exportar todos os dados em JSON, já que não há backup automático do banco.
  - **Pronto quando:** o arquivo exportado contém todo o histórico. *(Confirmar com o usuário se entra no MVP.)*

- [ ] **S6.5 — Semana de uso real** · `G`
  - Usar o app em todos os treinos de uma semana; anotar e corrigir os problemas encontrados.
  - **Pronto quando:** a lista de problemas da semana está resolvida ou movida para o backlog.
