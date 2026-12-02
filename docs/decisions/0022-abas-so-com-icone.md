# ADR-0022: Abas da navegação só com ícone

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário (sem texto nas abas); Claude (delegado: tamanhos e acessibilidade)
- **Relacionadas:** ADR-0016, ADR-0021

## Contexto

Com Treinar no centro (ADR-0021), o usuário preferiu que a barra inferior parecesse mais "botão do que texto" e
pediu para remover os rótulos das abas.

## Decisão

- As cinco abas mostram **só o ícone**, sem rótulo visível. Isto altera o ADR-0021 só no ponto do rótulo
  "Treinar" embaixo do círculo; ordem e destaque continuam.
- Estado ativo: ícone fill em ouro com a pílula de fundo (abas comuns) ou ícone fill no círculo ouro (Treinar),
  como antes (ADR-0016).
- Os nomes continuam para leitores de tela: cada aba tem `aria-label` ("Fichas", "Histórico", "Treinar",
  "Progresso", "Ajustes").
- A barra fica mais baixa (56 px de área de toque) e os ícones das abas comuns crescem para 26 px.

## Alternativas consideradas

- **Rótulo só na aba ativa:** reduz texto, mas a barra "pula" ao trocar de aba.
- **Manter rótulos:** mais fácil para quem usa o app pela primeira vez, mas o app é pessoal e o usuário já conhece
  as abas.

## Consequências

- Positivas: barra mais limpa e com cara de botões; mais espaço útil na tela.
- Negativas: os ícones precisam ser reconhecíveis sozinhos; se algum gerar dúvida, trocar o ícone em
  `apps/web/src/ui/icones.ts` (ADR-0016).
