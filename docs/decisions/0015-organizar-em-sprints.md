# ADR-0015: Organizar o trabalho em sprints

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário (dividir em sprints e tarefas); Claude (divisão e ordem)
- **Relacionadas:** ADR-0002, ADR-0009, ADR-0012

## Contexto

Antes de começar o código, o usuário pediu o projeto dividido em sprints, e cada sprint em tarefas.
O projeto não tem prazo (ADR-0002) e o código é gerado por Claude e revisado pelo usuário.

## Decisão

- O plano fica em [`docs/sprints/`](../sprints/README.md): uma visão geral, um arquivo por sprint e um backlog.
- Sprints **por entrega, não por tempo**: cada uma termina com algo usável no celular, publicado na Railway.
- MVP em 7 sprints (0 a 6): fundação e deploy → dados e exercícios → montar ficha → execução do treino →
  cálculos e progresso → sincronização → polimento e lançamento. Fases 2 e 3 ficam no backlog.
- Cada tarefa tem id `S<sprint>.<n>`, tamanho (`P`/`M`/`G`), critério de pronto verificável e ADRs relacionados.
- Trabalhar na ordem das sprints; uma tarefa só é marcada `[x]` depois da aprovação do usuário.

## Alternativas consideradas

- **Sprints de duração fixa (ex.: 1 semana):** sem prazo e com ritmo variável nas férias, o tempo fixo não ajuda.
- **Sync antes do treino:** adiaria o uso real; como o app é local-first, os dados ficam seguros no celular
  até a Sprint 5, e o modelo já nasce com os campos de sync.

## Consequências

- Positivas: progresso visível; cada sprint pode ser testada na academia.
- Negativas: o plano precisa ser atualizado quando o escopo mudar (com ADR, se a mudança for uma decisão).
