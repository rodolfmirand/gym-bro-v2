# ADR-0027: Exercícios e variações personalizados

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S1.5); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0023, ADR-0024, ADR-0025, ADR-0026

## Contexto

A S1.5 pede criar, editar e arquivar exercícios próprios e variações de exercícios existentes. O modelo já tem
`origem` (`biblioteca`/`usuario`), `variacaoDeId` e `arquivado` (ADR-0023), mas faltava decidir quem pode editar o
quê, como se cria uma variação e o que acontece com exercícios arquivados.

## Decisão

- **Criar exercício:** botão "+" no topo da biblioteca e da tela de um grupo muscular. Vindo de um grupo, o
  formulário já começa com esse grupo como músculo principal.
- **Criar variação:** botão "Criar variação" no detalhe de qualquer exercício. O formulário começa com os
  músculos, o equipamento e o modo de carga do exercício de origem. Variação de uma variação vira variação do
  mesmo principal, para a ligação ter um nível só (supino pausado com halteres → supino reto).
- **Formulário:** nome, músculos principais (pelo menos 1), secundários, equipamento (com ícone, ADR-0026), modo de
  carga (ADR-0024; segue o equipamento até o usuário escolher outro: halteres → por lado) e notas.
- **Nome repetido** (sem diferenciar maiúsculas nem acentos) não é aceito: dois exercícios com o mesmo nome
  confundem a busca e o histórico.
- **Editar:** só exercícios criados pelo usuário. Os da biblioteca ficam iguais em todo aparelho; para ajustar um,
  o caminho é criar uma variação.
- **Arquivar:** vale para qualquer exercício, inclusive os da biblioteca (para esconder o que não se usa).
  Arquivado some da busca e dos grupos, mas o histórico e as fichas antigas continuam apontando para ele. Uma
  entrada "Arquivados" no fim da biblioteca lista esses exercícios, e o detalhe tem "Restaurar".
- **Sem excluir** exercício por enquanto: excluir quebraria séries e fichas que apontam para ele; arquivar cobre o
  uso. A exclusão pode voltar depois, só para exercício sem nenhum uso.
- Exercícios do usuário aparecem nas listas com a etiqueta "Personalizado".

## Alternativas consideradas

- **Editar também os exercícios da biblioteca:** possível pelo modelo (última escrita vence), mas mistura o que
  veio pronto com o que o usuário mudou e impede atualizar o seed desse exercício (ADR-0023).
- **Escolher o exercício principal num seletor dentro do formulário:** mais flexível, mas o seletor de exercícios
  só chega na Sprint 2 (montar fichas); partir do detalhe resolve com um toque.
- **Excluir em vez de arquivar:** perderia o histórico ligado ao exercício.

## Consequências

- Positivas: criar uma variação leva poucos toques e já vem preenchida; nada do histórico se perde.
- Negativas: para corrigir algo num exercício da biblioteca é preciso criar uma variação e arquivar o original.
