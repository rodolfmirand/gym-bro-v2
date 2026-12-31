# Planejamento em sprints

O projeto é dividido em sprints. Cada sprint termina com **algo usável no celular**, publicado na Cloudflare
(ADR-0062 e ADR-0063; até a Sprint 6, na Railway).
Não há prazo fixo por sprint (ADR-0002: sem prazo definido); a sprint acaba quando todas as tarefas estão prontas.

## Visão geral

| Sprint | Objetivo | Entrega | Fase | Status |
|---|---|---|---|---|
| [0](sprint-00-fundacao.md) | Fundação e deploy | App vazio instalável no Android, servido pela Railway | MVP | Concluída |
| [1](sprint-01-dados-e-exercicios.md) | Modelo de dados e biblioteca de exercícios | Biblioteca navegável com exercícios e variações | MVP | Concluída |
| [2](sprint-02-montar-ficha.md) | Montar ficha de treino | Criar e editar programas do zero ou a partir de modelos | MVP | Concluída |
| [3](sprint-03-execucao-do-treino.md) | Execução do treino | Treinar de verdade na academia, com timer e aquecimento | MVP | Concluída |
| [4](sprint-04-calculos-e-progresso.md) | Cálculos, histórico e progresso | PRs, sugestão de carga, histórico e gráficos | MVP | Concluída |
| [5](sprint-05-sincronizacao.md) | Sincronização entre dispositivos | Mesmos dados no celular e no navegador | MVP | Concluída |
| [6](sprint-06-lancamento-mvp.md) | Polimento e lançamento do MVP | MVP fechado, testado em uso real | MVP | Em andamento |
| [7](sprint-07-aerobicos.md) | Aeróbicos | Registrar, planejar e acompanhar aeróbicos | 2 | Em andamento |
| [10](sprint-10-animacoes.md) | Animações dos exercícios (piloto) | Cinco exercícios com animação e a decisão de expandir | 3 | Em andamento |
| [Backlog](backlog.md) | Pós-MVP (fases 2 e 3) | — | 2 e 3 | — |

A ordem segue a prioridade do ADR-0009: montar ficha é essencial, então entra logo depois da fundação.
A sincronização vem depois do treino funcionar porque o app é local-first (ADR-0005): até lá os dados ficam
seguros no celular, e o modelo de dados já nasce com os campos de sync (Sprint 1). O ADR-0062 depois removeu a
sincronização: o app voltou a guardar os dados só no aparelho.

## Como ler uma tarefa

Cada tarefa tem um id (`S<sprint>.<n>`), um tamanho e um critério de pronto.

- **Tamanho:** `P` (pequena, poucas horas), `M` (média, cerca de um dia), `G` (grande, mais de um dia).
- **Pronto quando:** o que o usuário consegue verificar no app para aprovar a tarefa.
- **ADRs:** decisões que a tarefa precisa respeitar.

Marque `[x]` na tarefa quando o usuário aprovar. Ao terminar todas, atualize o status da sprint na tabela acima.

## Definição de pronto (vale para toda tarefa)

- Build sem erros e sem erros de TypeScript.
- Funciona no Chrome do Android, em tela de celular, com o app instalado e **offline**.
- Decisões novas registradas como ADR (ver [`CLAUDE.md`](../../CLAUDE.md)).
- Revisado e testado pelo usuário. Claude não faz commit sem pedido.
