# ADR-0051: Logo no centro do cabeçalho e sem o ícone de sincronização

- **Status:** Aceita
- **Data:** 2026-12-06
- **Decisores:** Usuário (pediu a mudança); Claude (detalhes de layout)
- **Relacionadas:** ADR-0010, ADR-0034, ADR-0050

## Contexto

O cabeçalho fixo tinha o voltar à esquerda e, à direita, o ícone de nuvem do estado da sincronização
(ADR-0050) seguido do logo (ADR-0034). O usuário pediu para tirar o ícone de nuvem e pôr o logo no centro, em
cima.

## Decisão

- **Cabeçalho fixo, em três colunas:**
  - à esquerda, o botão de voltar da página, quando ela tem um (como no ADR-0034);
  - no centro, o **logo** (ícone do triceratops), sem o nome do app;
  - à direita, o aviso "Offline", só quando não há conexão.
- O ícone de nuvem sai do cabeçalho. O estado da sincronização fica só em **Ajustes → Sincronização** (texto,
  última sincronização e "Sincronizar agora", ADR-0050).
- Esquerda e direita têm a mesma largura, para o logo ficar no centro exato da tela com ou sem o voltar e o
  aviso.

## Alternativas consideradas

- **Manter o ícone de nuvem só quando houver erro:** avisaria de uma chave inválida sem abrir Ajustes, mas o
  usuário pediu para tirar o ícone.

## Consequências

- Positivas: cabeçalho mais limpo e simétrico; o logo fica sempre no mesmo lugar.
- Negativas: um erro de sincronização (chave inválida, servidor fora) só aparece em Ajustes. Os dados continuam
  seguros no aparelho e sobem no próximo sync que der certo.
