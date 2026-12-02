# ADR-0014: Cores do ícone em amarelo (preto no amarelo + ouro no preto)

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário (as duas versões); Claude (onde cada uma é usada)
- **Relacionadas:** ADR-0010, ADR-0013

## Contexto

O ADR-0013 definiu o ícone verde-limão no preto (variante A). Depois o usuário pediu uma paleta amarela, avaliou
quatro opções ([`gymbro-icone-variantes-amarelo.svg`](../assets/icone/gymbro-icone-variantes-amarelo.svg)) e
escolheu duas: **Y4 — preto no amarelo** e **Y2 — amarelo ouro no preto**. Esta decisão substitui apenas a cor
do ADR-0013; forma, enquadramento e formatos continuam valendo.

## Decisão

| Versão | Cores | Onde |
|---|---|---|
| Y4 — preto no amarelo | silhueta `#111111` sobre `#FFD60A` | ícone do app instalado: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, SVG mestre `gymbro-icone.svg` |
| Y2 — ouro no preto | silhueta `#FFC21A` sobre `#111111` | `favicon.svg`, `favicon.ico` e logo dentro do app (`gymbro-logo-ouro.svg`) |

- Na tela inicial do celular, o fundo amarelo destaca o ícone; dentro do app (escuro) e na aba do navegador,
  a versão ouro no preto combina com a interface.
- A cor primária da interface passa a ser o **ouro `#FFC21A`** (ADR-0010).
- Manifest: `theme_color` e `background_color` `#111111` (o app é escuro).

## Alternativas consideradas

- **Manter o verde-limão (ADR-0013):** substituído pela preferência do usuário pelo amarelo.
- **Uma única versão:** o usuário gostou das duas; cada uma funciona melhor em um contexto.

## Consequências

- Positivas: ícone de alto contraste na tela inicial; identidade amarela consistente dentro do app.
- Negativas: há dois tons de amarelo (`#FFD60A` no ícone, `#FFC21A` na interface). São próximos, mas podem ser
  unificados num tom só se a diferença incomodar.
