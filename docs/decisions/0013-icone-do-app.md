# ADR-0013: Ícone do app a partir do logo da v1

- **Status:** Proposta
- **Data:** 2026-12-02
- **Decisores:** Usuário (forma: logo da v1); Claude (proposta: combinações de cor e formatos)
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

### Proposta
- Cor única para a silhueta sobre um fundo sólido (sem degradê), centralizada pelo bounding box real
  (x 331–694, y 256–477 no SVG original).
- Arquivos a gerar a partir de um SVG mestre:
  - `favicon.svg` e `favicon.ico` (32 px);
  - ícones PWA `192` e `512` (`purpose: any`), com a silhueta ocupando cerca de 72% da largura;
  - ícone PWA `512` **maskable**, com fundo até a borda e a silhueta dentro da zona segura (círculo de 80%);
  - `apple-touch-icon` 180 px.
- Combinações de cor avaliadas em [`gymbro-icone-variantes.svg`](../assets/icone/gymbro-icone-variantes.svg):
  - A — limão `#C6F432` no preto `#111111`;
  - B — branco no preto (igual à v1);
  - C — preto no limão;
  - D — creme `#F3FFCC` no verde `#1F5C3A`.

## Consequências

- Positivas: continuidade com a v1; silhueta simples, legível até em 32 px.
- Negativas: a silhueta é horizontal (mais larga que alta), então sobra espaço em cima e embaixo no quadrado.

## Pendências

- Escolha da combinação de cor pelo usuário. A cor escolhida também orienta a paleta do app (ADR-0010).
