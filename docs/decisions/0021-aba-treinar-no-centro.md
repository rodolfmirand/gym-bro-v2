# ADR-0021: Aba Treinar destacada no centro da navegação

- **Status:** Aceita (alterada por ADR-0022)
- **Data:** 2026-12-02
- **Decisores:** Usuário (aba principal no meio, em destaque); Claude (delegado: ordem das outras abas e visual)
- **Relacionadas:** ADR-0010, ADR-0016

## Contexto

Na Sprint 0 a navegação inferior tinha cinco abas iguais, com Treinar na ponta esquerda. Depois de testar no
Android, o usuário pediu que a aba principal ficasse no meio e em destaque. Treinar é a ação mais usada (abrir o
treino do dia na academia) e o meio da barra é o ponto mais fácil de alcançar com o polegar.

## Decisão

- Ordem das abas: **Fichas · Histórico · Treinar · Progresso · Ajustes**. Planejamento e registro ficam à esquerda;
  análise e configuração à direita.
- Treinar continua sendo a rota inicial (`/`).
- Visual da aba central:
  - Círculo ouro de 56 px que sobe acima da barra, com um anel na cor do fundo separando-o da barra.
  - Ícone escuro (cor do fundo) sobre o ouro: `barbell` bold quando inativa, fill quando ativa (ADR-0016).
  - Rótulo "Treinar" embaixo, em ouro quando ativa, como as outras abas.
- As outras quatro abas não mudam.

## Alternativas consideradas

- **Treinar na ponta esquerda, igual às outras:** era o estado anterior; não dá destaque à ação principal.
- **Botão flutuante (FAB) fora da barra:** cobre conteúdo das telas e duplica a navegação.

## Consequências

- Positivas: a ação principal fica no alcance do polegar e é reconhecível de longe.
- Negativas: o círculo elevado ocupa um pouco da área acima da barra; o conteúdo das páginas precisa de espaço
  extra no fim para não ficar escondido atrás dele.
