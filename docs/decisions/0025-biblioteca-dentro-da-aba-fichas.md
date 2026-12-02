# ADR-0025: Biblioteca de exercícios dentro da aba Fichas

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S1.4); usuário (pediu a grade de grupos e aprovou)
- **Relacionadas:** ADR-0007, ADR-0021, ADR-0022, ADR-0023, ADR-0026

## Contexto

A Sprint 1 entrega a tela da biblioteca de exercícios (S1.4), mas a barra inferior tem cinco abas fixas
(ADR-0021, ADR-0022) e nenhuma delas é de exercícios. A biblioteca é usada sobretudo ao montar fichas
(Sprint 2) e, depois, para consultar o histórico de um exercício (Sprint 4).

## Decisão

- A biblioteca fica **dentro da aba Fichas**: um card "Exercícios" no topo da tela de Fichas abre a lista.
- Rotas: `/exercicios` (grupos e busca), `/exercicios/grupo/:grupo` e `/exercicios/:id` (detalhe). Nessas rotas a
  aba Fichas continua ativa.
- **Tela inicial da biblioteca** (refeita a pedido do usuário depois da primeira versão):
  - Busca por nome no topo, sem diferenciar maiúsculas nem acentos ("agach bulgaro" acha "Agachamento búlgaro").
    Com texto digitado, a busca procura em todos os grupos e mostra a lista de resultados.
  - Sem busca: grade de 3 colunas com os 16 grupos musculares, cada um com seu ícone (ADR-0026) e a quantidade
    de exercícios.
- **Tela do grupo** (`/exercicios/grupo/:grupo`): só aqui aparece o filtro de **equipamento**, em chips, e só com
  os equipamentos que existem no grupo. O grupo é o do músculo **primário**.
- Busca e filtro ficam no endereço, então voltar do detalhe mantém o que estava escolhido.
- Listas em ordem alfabética; variações aparecem como qualquer exercício, com "Variação de …" embaixo do nome.
  Exercícios arquivados ou excluídos não aparecem.
- **Detalhe:** equipamento, modo de carga padrão (ADR-0024), músculos primários e secundários, o exercício
  principal (se for variação) e as variações dele. O histórico entra na Sprint 4.

## Alternativas consideradas

- **Sexta aba "Exercícios":** deixaria a barra apertada e quebraria o equilíbrio com Treinar no centro.
- **Dentro de Ajustes:** a biblioteca não é configuração; ficaria escondida.
- **Lista única com chips de grupo e de equipamento na mesma tela** (primeira versão): o usuário não gostou;
  duas fileiras de chips poluem a tela e escondem o que importa.
- **Filtro de grupo também pelos músculos secundários:** traz resultados demais (supino em "tríceps",
  terra em "trapézio"), o que atrapalha achar o exercício.

## Consequências

- Positivas: nenhuma aba nova; a biblioteca fica perto de onde é usada (montar fichas).
- Negativas: um toque a mais para chegar à biblioteca a partir de outras abas. Na Sprint 2, escolher exercício
  para a ficha reaproveita a mesma lista.
