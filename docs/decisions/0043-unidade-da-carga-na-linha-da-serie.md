# ADR-0043: Unidade da carga na linha da série

- **Status:** Aceita
- **Data:** 2026-12-04
- **Decisores:** Usuário (pediu o "kg" na carga das séries salvas); Claude (detalhes)
- **Relacionadas:** ADR-0024, ADR-0038, ADR-0039

## Contexto

Na tela de execução, a linha de cada série mostra a carga e as reps sem unidade: "80 × 5" (ADR-0038, ADR-0039).
Testando no celular, o usuário pediu o "kg" na carga de cada série salva.

## Decisão

- A carga na linha da série passa a mostrar a unidade: **"80 kg × 5"**, e com RPE **"80 kg × 5 @ 8,5"**.
- A unidade segue o modo de carga (ADR-0024), numa forma curta que cabe na linha:
  - `total`: **kg**;
  - `por_lado` e `unilateral`: **kg/lado** (ex.: "20 kg/lado × 10").
- Vale para todas as linhas com carga, feitas e pendentes, para a lista não misturar os dois formatos. Sem carga
  definida, a linha continua com "—".
- A unidade fica num tamanho menor e na cor secundária, para o número continuar sendo o destaque.
- A "Última vez" e o resumo do treino continuam como estão: lá o modo aparece uma vez no fim da lista
  ("(kg por lado)"), e repetir a unidade em cada série deixaria a linha longa demais.

Isto altera o formato da linha da série do ADR-0039.

## Alternativas consideradas

- **"kg" só nas séries feitas:** é o pedido ao pé da letra, mas a mesma lista ficaria com dois formatos.
- **"kg por lado" / "kg cada lado" por extenso, como no stepper:** fica longo demais na linha, ao lado das reps e
  do RPE, numa tela de 375 px.

## Consequências

- Positivas: a carga de cada série fica clara sem olhar o stepper, inclusive no modo por lado.
- Negativas: a linha fica um pouco mais longa; com RPE e nota, o espaço da faixa de reps diminui.
