# ADR-0067: Biblioteca de exercícios ampliada

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Usuário (ampliar exercícios e variações); Claude (lista e regra dos repetidos)
- **Relacionadas:** ADR-0023, ADR-0024, ADR-0027

## Contexto

A biblioteca tinha 96 exercícios. O usuário precisou criar alguns no meio do treino, o que interrompe o descanso, e
"Trocar por variação" oferecia poucas opções fora do supino, do agachamento e do terra.

## Decisão

- A biblioteca passa a cobrir as máquinas, polias, halteres e pesos corporais comuns numa academia, com as variações
  ligadas ao exercício principal, para aparecerem em "Trocar por variação".
- Os exercícios antigos não mudam: mesmos ids, nomes e músculos. Fichas e histórico continuam iguais.
- **Nome repetido:** se o usuário já criou um exercício com o mesmo nome (sem diferenciar maiúsculas nem acentos), o da
  biblioteca entra **arquivado**. O do usuário continua em uso, com o histórico dele.
- Nomes diferentes para o mesmo movimento não são detectados: os dois aparecem, e dá para arquivar um.

## Alternativas consideradas

- **Juntar o exercício do usuário com o da biblioteca:** pede mudar fichas e séries já gravadas; arriscado para o ganho.
- **Só facilitar a criação durante o treino:** ainda exige preencher músculos e equipamento no meio do descanso.

## Consequências

- Positivas: menos exercícios criados à mão e mais opções de troca.
- Negativas: listas mais longas por grupo; a busca e o filtro de equipamento ajudam.
