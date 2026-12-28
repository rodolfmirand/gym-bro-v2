# ADR-0033: Ícone do grupo muscular nos exercícios de programas e modelos

- **Status:** Aceita (alterada por ADR-0056)
- **Data:** 2026-12-02
- **Decisores:** Usuário (pediu a troca); Claude (detalhes de layout)
- **Relacionadas:** ADR-0026, ADR-0029, ADR-0032

## Contexto

O ADR-0026 pôs o ícone do equipamento num quadrado à esquerda de cada exercício nas listas. No editor do dia
(ADR-0029) e na prévia dos modelos (ADR-0032), o usuário prefere ver primeiro **qual músculo** o exercício
trabalha. O equipamento continua útil, mas como informação secundária.

## Decisão

- Nas listas de exercícios **do editor do dia e da prévia de modelo**:
  - O quadrado à esquerda mostra o **ícone do grupo muscular** (silhueta do ADR-0026) do **primeiro músculo
    primário** do exercício.
  - O equipamento vira uma **tag** discreta (ícone pequeno e nome, em texto secundário) na linha do resumo da
    prescrição.
- A biblioteca de exercícios e o seletor continuam com o ícone do equipamento no quadrado. Lá a navegação já é
  por grupo muscular, então o equipamento é o que diferencia os exercícios.

## Alternativas consideradas

- **Selo pequeno do equipamento no canto do quadrado:** ocupa menos espaço, mas fica pequeno demais para
  reconhecer a 375 px.
- **Trocar em todas as listas, inclusive na biblioteca:** dentro de um grupo, todos os exercícios teriam o mesmo
  ícone.
- **Silhueta com todos os músculos primários acesos:** o recorte fica grande e o ícone perde detalhe.

## Consequências

- Positivas: no programa dá para ver de relance a distribuição de músculos do dia.
- Negativas: exercícios com vários músculos primários mostram só o primeiro; as listas do programa e da
  biblioteca ficam com ícones diferentes no quadrado.
