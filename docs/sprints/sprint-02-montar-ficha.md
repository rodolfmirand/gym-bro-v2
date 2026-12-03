# Sprint 2 — Montar ficha de treino

**Objetivo:** a funcionalidade essencial do app (ADR-0009): montar fichas do zero ou a partir de modelos.

**Entrega:** aba Fichas com programas completos, prescrição configurável por exercício e modelos prontos.

**Status:** concluída em 2026-12-02 (programas com semanas e deload, editor de ficha, prescrição e regra de
progressão por exercício, 4 modelos sugeridos e programa ativo com o treino do dia na aba Treinar)

## Tarefas

- [x] **S2.1 — Estrutura do programa** · `M` · ADR-0007
  - Programa → semanas (mesociclo) → dias de treino → exercícios prescritos.
  - Dias da semana do programa (o usuário treina de segunda a sábado).
  - Marcar uma semana como **deload** (deload programado; o automático fica no backlog).
  - **Pronto quando:** dá para criar um programa com várias semanas e dias e ver a estrutura.

- [x] **S2.2 — Editor de ficha** · `G` · ADR-0029
  - Criar programa do zero; adicionar, renomear, duplicar e remover dias.
  - Adicionar exercícios pela biblioteca; reordenar arrastando; agrupar em superset/biset.
  - Duplicar a semana anterior.
  - **Pronto quando:** o usuário monta sua ficha real de segunda a sábado pelo celular.

- [x] **S2.3 — Prescrição por exercício** · `G` · ADR-0007, ADR-0024, ADR-0030
  - Séries planejadas com tipo configurável (aquecimento, top set, back-off, AMRAP, drop set, rest-pause,
    myo-reps, cluster).
  - Alvo configurável por série: reps fixas ou faixa, carga fixa, RPE/RIR alvo ou % do 1RM.
  - Tempo de descanso por exercício (usado pelo timer na Sprint 3).
  - Modo de carga do exercício na ficha: total, por lado ou unilateral (ADR-0024).
  - **Pronto quando:** a ficha mostra a prescrição de forma legível, ex.: "Agachamento · 1 × 3 @ 8 + 3 × 5 a 80%".

- [x] **S2.4 — Regra de progressão** · `P` · ADR-0007, ADR-0031
  - Escolher a regra por exercício: progressão dupla, RPE alvo ou % do 1RM, com os parâmetros
    (faixa de reps, incremento em kg).
  - Só configuração; o cálculo da sugestão entra na Sprint 4.
  - **Pronto quando:** a regra fica salva e aparece no detalhe do exercício na ficha.

- [x] **S2.5 — Modelos sugeridos** · `M` · ADR-0007, ADR-0032
  - 3 a 4 modelos: hipertrofia (push/pull/legs), upper/lower, força (base nos três levantamentos) e
    powerbuilding de segunda a sábado alternando hipertrofia e força.
  - "Usar modelo" cria uma cópia editável.
  - **Pronto quando:** o usuário cria uma ficha a partir de um modelo e edita livremente.

- [x] **S2.6 — Programa ativo** · `P` · ADR-0028, ADR-0035
  - Marcar um programa como ativo; a aba Treinar passa a sugerir o dia de hoje.
  - **Pronto quando:** a aba Treinar mostra o treino do dia do programa ativo.
