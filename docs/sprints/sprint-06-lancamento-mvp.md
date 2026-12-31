# Sprint 6 — Polimento e lançamento do MVP

**Objetivo:** fechar o MVP: completar o timer com push, revisar a experiência e corrigir o que aparecer no uso real.

**Entrega:** MVP usado por uma semana inteira de treino (segunda a sábado) sem bloqueios.

**Status:** em andamento

## Tarefas

- [x] **S6.1 — Push no fim do descanso** · `M` · ADR-0008, ADR-0052
  - Web Push (VAPID): o app agenda no servidor a notificação para o horário de término do descanso.
  - Cancelar ao pular ou ajustar o timer; sem internet, continua só o aviso local.
  - **Pronto quando:** com internet e o app em segundo plano, a notificação chega no fim do descanso.

- [x] **S6.2 — Revisão de UX** · `M` · ADR-0010
  - Estados vazios, mensagens de erro, confirmações de exclusão, contraste (WCAG AA) e tamanho de toque.
  - Feedbacks que seriam do mascote (PR, fim de descanso, treino pulado) com UI simples (ADR-0012).
  - **Pronto quando:** o usuário passa pelas telas principais sem dúvidas.
  - Revisão (375 px): textos passam AA (pior caso 4,96:1); estados vazios e confirmações já cobriam as telas, e os
    feedbacks de recorde, fim de descanso e treino pulado já existem. Corrigido: chips e dias do calendário do
    histórico de 40 para 44 px; remover a chave de sincronização agora pede confirmação.

- [x] **S6.3 — Qualidade do PWA** · `P`
  - Auditoria Lighthouse (PWA, performance, acessibilidade); conferir offline completo e atualização de versão.
  - **Pronto quando:** sem problemas críticos na auditoria.
  - Auditoria (Lighthouse 13, que não tem mais a categoria PWA): acessibilidade 100 em todas as abas, performance
    de 94 a 100. Corrigido: a lista de modelos da aba Fichas pulava ao carregar (CLS 0,31 → 0). Conferido num
    Chrome headless: offline em todas as abas, aviso de versão nova e atualização pelo botão.

- [x] **S6.4 — Backup manual** · `P` · ADR-0003, ADR-0053
  - Exportar todos os dados em JSON, já que não há backup automático do banco.
  - **Pronto quando:** o arquivo exportado contém todo o histórico. Entra no MVP só a exportação (ADR-0053).

- [x] **S6.6 — Versão para PC do editor de fichas** · `G` · ADR-0055
  - A partir de 1024 px: barra lateral no lugar da navegação inferior e, na página do programa, os dias da semana
    lado a lado, com a prescrição num painel à direita e arrastar para reordenar ou mover entre dias.
  - **Pronto quando:** dá para montar uma semana inteira de um programa no PC sem trocar de página.

- [x] **S6.7 — Visual minimalista e histórico em lista** · `M` · ADR-0056, ADR-0057
  - Listas sem caixa por item, sem quadrados de ícone decorativos, selos só com texto, destaques com filete ouro e
    campos de texto sem borda. No Histórico, a lista dos últimos treinos vem primeiro e o calendário fica recolhido
    atrás de um botão.
  - **Pronto quando:** nenhuma tela tem lista em caixas com borda e o Histórico abre na lista do mais recente para o
    mais antigo.

- [x] **S6.8 — App só local na Cloudflare** · `M` · ADR-0062, ADR-0063
  - Tirar API, banco, sincronização e push; publicar o app como site estático na Cloudflare e desligar a Railway.
  - **Pronto quando:** o app instalado pelo endereço novo funciona offline no celular e a Railway está desligada.

- [x] **S6.9 — Atualizar a ficha com o treino feito** · `M` · ADR-0065
  - Ao finalizar um treino com exercícios trocados, adicionados ou removidos, perguntar se a ficha deve mudar.
  - **Pronto quando:** um exercício trocado no treino aparece no dia da ficha depois de confirmar, em todas as semanas.

- [x] **S6.10 — Biblioteca de exercícios ampliada** · `M` · ADR-0067
  - Acrescentar os exercícios e variações comuns de academia, ligados ao principal para a troca no treino.
  - **Pronto quando:** os exercícios que o usuário criou à mão existem na biblioteca, e o que ele criou segue intacto.

- [x] **S6.11 — Mais variações na biblioteca** · `M` · ADR-0067
  - Acrescentar as versões guiadas, no smith, na polia, unilaterais e com elástico que faltaram na S6.10.
  - **Pronto quando:** "remada curvada guiada" e as outras variações de máquina aparecem na busca e em "Trocar por
    variação".

- [x] **S6.12 — Repetir semanas do programa** · `M` · ADR-0069
  - Escolher no programa quais semanas se repetem depois da última: todas, as finais ou só a última.
  - **Pronto quando:** um programa configurado para repetir a última semana continua nela, sem adicionar semanas.

- [ ] **S6.13 — Detalhe do treino recolhido** · `P` · ADR-0072
  - Ícone do músculo em cada exercício, séries que abrem ao tocar e dias em ouro na lista do Histórico.
  - **Pronto quando:** o detalhe de um treino abre com as séries recolhidas e cada exercício expande ao tocar.

- [ ] **S6.5 — Semana de uso real** · `G`
  - Usar o app em todos os treinos de uma semana; anotar e corrigir os problemas encontrados.
  - **Pronto quando:** a lista de problemas da semana está resolvida ou movida para o backlog.
