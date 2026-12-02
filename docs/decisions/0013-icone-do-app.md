# ADR-0013: Ícone do app a partir do logo da v1

- **Status:** Aceita (alterada por ADR-0014)
- **Data:** 2026-12-02
- **Decisores:** Usuário (forma: logo da v1; cor: variante A); Claude (formatos e enquadramento)
- **Relacionadas:** ADR-0010, ADR-0012

## Contexto

O usuário gostava do ícone da primeira versão do GymBro. Ele foi encontrado no repositório do frontend da v1
([EdOc-PS/FRONTEND_gym-bro](https://github.com/EdOc-PS/FRONTEND_gym-bro), arquivo `public/assets/logo.svg`,
commit `aecd078`), onde era usado como favicon e no header.

É uma silhueta lateral de triceratops, branca, sem fundo, num SVG de 1024 × 768.

## Decisão

### Decidido pelo usuário
- A forma do ícone é a silhueta de triceratops da v1, sem redesenho.
  Cópia fiel: [`docs/assets/icone/gymbro-logo-v1-original.svg`](../assets/icone/gymbro-logo-v1-original.svg).

- **Cor: variante A — silhueta verde-limão `#C6F432` sobre fundo preto `#111111`**, sem degradê.
  As outras combinações avaliadas (branco no preto, preto no limão, creme no verde) estão em
  [`gymbro-icone-variantes.svg`](../assets/icone/gymbro-icone-variantes.svg).

### Formatos
SVG mestre: [`docs/assets/icone/gymbro-icone.svg`](../assets/icone/gymbro-icone.svg). A silhueta é centralizada
pelo bounding box real (x 331–694, y 256–477 no SVG original). Arquivos em `docs/assets/icone/pwa/`:

| Arquivo | Uso | Fundo | Silhueta (largura) |
|---|---|---|---|
| `favicon.svg` | aba do navegador | arredondado (rx 112/512) | 80% |
| `favicon.ico` | navegadores antigos (16, 32, 48 px) | arredondado | 80% |
| `icon-192.png`, `icon-512.png` | manifest, `purpose: "any"` | arredondado, cantos transparentes | 72% |
| `icon-maskable-512.png` | manifest, `purpose: "maskable"` (Android) | até a borda | 62,5%, dentro do círculo seguro de 80% |
| `apple-touch-icon.png` | iOS, 180 px | até a borda (o iOS arredonda) | 68% |

Os arquivos foram gerados com `@resvg/resvg-js` (SVG → PNG) e Pillow (ICO). Quando o app for criado, eles vão
para `apps/web/public/` e entram no manifest do `vite-plugin-pwa`, com `theme_color` e `background_color` `#111111`.

## Consequências

- Positivas: continuidade com a v1; silhueta simples, legível até em 32 px.
- Negativas: a silhueta é horizontal (mais larga que alta), então sobra espaço em cima e embaixo no quadrado.

- A cor do ícone define a base da paleta do app: fundo `#111111` e primário `#C6F432` (ADR-0010).
