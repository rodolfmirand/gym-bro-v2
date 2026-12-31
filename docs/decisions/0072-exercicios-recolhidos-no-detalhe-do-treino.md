# ADR-0072: Exercícios com ícone e séries recolhidas no detalhe do treino

- **Status:** Aceita
- **Data:** 2026-12-31
- **Decisores:** Usuário (pedido); Claude (delegado, formato)
- **Relacionadas:** ADR-0026, ADR-0033, ADR-0042, ADR-0047, ADR-0057, ADR-0068

## Contexto

O detalhe do treino (ADR-0047) mostra todas as séries abertas, uma por linha. Um treino de 20 séries vira uma tela
longa, e os exercícios só se distinguem pelo nome. Na lista do Histórico, o dia aparece em cinza, enquanto na ficha o
dia da semana é ouro.

## Decisão

1. **Exercício recolhido:** cada exercício do detalhe é uma linha com o ícone do grupo muscular principal, o nome e,
   abaixo, "4 séries · 2.710 kg". O troféu aparece na linha quando alguma série bateu recorde.
2. **Tocar abre e fecha as séries.** Dá para ter vários abertos. Todos começam fechados. Com as séries abertas, tocar
   numa delas continua abrindo a correção.
3. **Aeróbico** não tem séries: a linha mostra o ícone da modalidade e o que foi feito, e tocar abre a correção.
4. O resumo do fim do treino usa a mesma lista, porque é a mesma tela (ADR-0047).
5. **Lista do Histórico:** o dia da semana e o número ficam em ouro. Treino pulado continua em cinza.

No ADR-0047, muda só a forma do card "Exercícios"; a correção e a exclusão não mudam.

## Alternativas consideradas

- **Um exercício aberto por vez:** atrapalha comparar dois exercícios do mesmo treino.
- **Recolher só no Histórico:** as duas telas deixariam de ser iguais, sem ganho.

## Consequências

- Positivas: o treino inteiro cabe em uma ou duas telas, e o músculo se reconhece pelo desenho.
- Negativas / riscos: corrigir uma série pede um toque a mais.
