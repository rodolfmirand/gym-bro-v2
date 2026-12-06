# Sprint 4 — Cálculos, histórico e progresso

**Objetivo:** transformar os registros em informação: e1RM, PRs, volume, sugestão de carga, histórico e gráficos.

**Entrega:** abas Histórico e Progresso completas; PRs e sugestões aparecendo durante o treino.

**Status:** concluída em 2026-12-06 (biblioteca de cálculos, recordes durante o treino, sugestão de carga com
o motivo, histórico com calendário e correção de séries, aba Progresso com e1RM, tonelagem e séries por grupo, e
metas de volume em faixa)

## Tarefas

- [x] **S4.1 — Biblioteca de cálculos** · `M` · ADR-0007, ADR-0024, ADR-0044
  - Em `packages/shared`: e1RM (tabela RPE de Tuchscherer com RPE; Epley sem RPE; só séries de trabalho até 10 reps),
    volume por grupo muscular (primário 1, secundário 0,5), tonelagem, arredondamento para as anilhas.
  - Testes unitários desses cálculos (são poucos e evitam erro silencioso nos gráficos).
  - Carga do movimento, tonelagem e volume conforme o modo de carga (ADR-0024).
  - **Pronto quando:** os testes passam com exemplos conferidos à mão.

- [x] **S4.2 — Recordes (PRs)** · `M` · ADR-0007, ADR-0024, ADR-0045
  - Detectar 1RM real, e1RM, recorde de reps por carga e volume da sessão por exercício.
  - Destaque na hora da série durante o treino (feedback de UI, já que o mascote foi adiado, ADR-0012).
  - Recordes unilaterais separados dos bilaterais; total e por lado comparados pelo total (ADR-0024).
  - **Pronto quando:** bater um recorde mostra o aviso na hora e ele aparece no histórico do exercício.

- [x] **S4.3 — Sugestão de carga** · `M` · ADR-0007, ADR-0046
  - Calcular a carga da próxima sessão pela regra do exercício (S2.4), arredondada para as anilhas.
  - Mostrar a sugestão na tela de execução, com o motivo ("bateu o topo da faixa: +2,5 kg").
  - **Pronto quando:** a sugestão aparece pré-preenchida e o usuário pode aceitar ou mudar.

- [x] **S4.4 — Histórico e calendário** · `M` · ADR-0047
  - Calendário com dias treinados, pulados e de deload; lista de sessões.
  - Detalhe da sessão; editar ou excluir séries depois do treino.
  - Histórico por exercício (no detalhe da biblioteca).
  - **Pronto quando:** dá para abrir qualquer treino passado e corrigir um valor.

- [x] **S4.5 — Gráficos de progresso** · `G` · ADR-0004, ADR-0048
  - e1RM por exercício ao longo do tempo; tonelagem por sessão/semana; séries semanais por grupo muscular.
  - Filtro de período.
  - **Pronto quando:** os gráficos dos três levantamentos principais refletem os treinos registrados.

- [x] **S4.6 — Metas de volume** · `P` · ADR-0007, ADR-0049
  - Meta de séries semanais por grupo muscular (faixa configurável) e comparação no gráfico de volume.
  - **Pronto quando:** o gráfico mostra se cada grupo está abaixo, dentro ou acima da meta.
