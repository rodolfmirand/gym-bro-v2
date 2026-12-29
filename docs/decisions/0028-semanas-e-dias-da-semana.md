# ADR-0028: Semanas do programa e dias da semana

- **Status:** Aceita (alterada por ADR-0069)
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S2.1); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0009, ADR-0023, ADR-0024

## Contexto

A Sprint 2 pede a estrutura programa → semanas (mesociclo) → dias → exercícios, com dias da semana (o usuário
treina de segunda a sábado), uma semana marcada como deload e "duplicar a semana anterior" (ADR-0009).

O modelo do ADR-0023 não tem semanas: o programa só guarda `semanasMesociclo` (um número) e
`deloadACadaSemanas`, e os dias de treino são um rodízio sem dia da semana. Com isso não dá para uma semana ter
cargas ou séries diferentes de outra (periodização), nem para marcar uma semana específica como deload, nem para
duplicar uma semana.

## Decisão

- **Nova entidade `SemanaPrograma`:** `programaId`, `ordem` (semana 1, 2, 3…) e `deload` (sim/não). Cada semana tem
  **seus próprios dias e exercícios**, então a semana 3 pode ter mais carga que a 1, e a semana de deload, menos
  séries.
- **`DiaTreino`** ganha `semanaId` e `diaSemana` (segunda a domingo, ou nenhum, para quem treina em rodízio sem dia
  fixo). `programaId` continua no dia para facilitar as consultas.
- **`Programa`:**
  - sai `semanasMesociclo` (passa a ser a quantidade de semanas cadastradas);
  - sai `deloadACadaSemanas` (o deload é marcado na própria semana);
  - entra `inicioEm` (data de início, preenchida ao ativar o programa, S2.6).
- **Semana atual:** contada a partir de `inicioEm`. Depois da última semana o ciclo recomeça na semana 1 (novo
  mesociclo). Um programa de uma semana só é o caso comum de quem repete a mesma ficha toda semana.
- **Duplicar semana:** copia os dias e exercícios da semana escolhida para uma semana nova, que depois pode ser
  ajustada (ex.: subir a %).
- **Editar várias semanas de uma vez:** ao mudar um exercício, o editor (S2.2) oferece aplicar a mudança às semanas
  seguintes, para não ser preciso repetir a mesma edição em cada semana.
- Isto altera o ADR-0023 só na parte de programa e dia de treino; o ADR-0023 passa a
  `Aceita (alterada por ADR-0028)`.

## Alternativas consideradas

- **Manter o modelo atual (uma ficha + "deload a cada N semanas"):** simples, mas não deixa as semanas terem
  cargas diferentes nem duplicar semana, que estão no MVP.
- **Uma ficha base e, por semana, só ajustes** (ex.: "semana 2: +5%"): menos registros, mas a tela fica complexa e
  não cobre trocar séries ou exercícios numa semana.
- **Só rodízio de dias (A, B, C) sem dia da semana:** não atende quem treina em dias fixos; continua possível
  deixando o dia da semana vazio.

## Consequências

- Positivas: periodização de verdade (semanas diferentes, deload numa semana específica); "duplicar semana" vira
  uma cópia simples; a aba Treinar sabe qual treino é hoje pelo dia da semana.
- Negativas: mais registros (6 dias × 4 semanas × 6 exercícios ≈ 150 exercícios prescritos num programa, pequeno
  para o banco local e para o sync); editar o mesmo exercício em todas as semanas depende do "aplicar às semanas
  seguintes" do editor.
