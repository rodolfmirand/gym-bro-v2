# ADR-0034: Botão de voltar no cabeçalho e logo à direita

- **Status:** Aceita (alterada por ADR-0051)
- **Data:** 2026-12-02
- **Decisores:** Usuário (pediu a mudança); Claude (detalhes de layout)
- **Relacionadas:** ADR-0002, ADR-0010, ADR-0014, ADR-0022

## Contexto

O cabeçalho fixo do app mostrava o logo e o nome "GymBro" à esquerda. O botão de voltar ficava na página, ao
lado do título. O usuário pediu:

- o voltar no cabeçalho;
- o logo do lado direito;
- sem o nome do app.

## Decisão

- **Cabeçalho fixo:**
  - à esquerda, o **botão de voltar** da página, quando ela tem um. Ele aparece **só com a seta, sem fundo**
    (variante `fantasma` do `BotaoIcone`), e a seta fica alinhada com a margem do conteúdo;
  - à direita, o **logo** (ícone do triceratops, ADR-0014), sem o nome "GymBro";
  - o aviso "Offline" fica logo antes do logo.
- O cabeçalho tem a mesma altura com ou sem o voltar, para o conteúdo não pular entre telas.
- O título da página continua no topo do conteúdo, agora sem o voltar ao lado. O botão de ação da página (ex.:
  "+" em Fichas) continua ao lado do título.
- Implementação: o componente `Pagina` envia o voltar para um espaço do cabeçalho (portal do React). As páginas
  continuam passando a prop `voltar` como antes.

## Alternativas consideradas

- **Voltar e título juntos no cabeçalho:** títulos longos (ex.: nomes de modelos) não caberiam a 375 px.
- **Manter o nome "GymBro" ao lado do logo à direita:** o usuário pediu para tirar.

## Consequências

- Positivas:
  - o voltar fica sempre no mesmo lugar, mesmo ao rolar a tela;
  - o título ganha a largura toda.
- Negativas: o nome do app só aparece no ícone instalado e na aba do navegador.
