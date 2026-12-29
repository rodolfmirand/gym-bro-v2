# ADR-0071: Botões só de ícone sem fundo

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Usuário
- **Relacionadas:** ADR-0016, ADR-0034, ADR-0056, ADR-0059

## Contexto

O voltar do cabeçalho (ADR-0034) e o lápis do programa já apareciam só com o ícone, mas os três pontinhos, o fechar das
folhas e outros botões de ícone continuavam dentro de um quadrado. O usuário pediu o mesmo visual para todos.

## Decisão

- O `BotaoIcone` não tem fundo nem borda por padrão: só o ícone. A variante `fantasma` dele deixa de existir, porque
  virou o padrão.
- A área de toque continua com 48 px (ADR-0059), e o fundo de superfície aparece só durante o toque.
- Exceção: o `destaque` (ouro), usado na ação principal da tela ("+" de criar) e no calendário aberto do histórico.
- Não mudam os controles de valor (− e + de carga, reps e anilhas) nem os botões da barra de descanso, que não são
  `BotaoIcone`.

## Alternativas consideradas

- **Marcar `fantasma` em cada botão:** mesmo resultado hoje, mas um botão novo voltaria a nascer com fundo.
- **Tirar o fundo também do "+" em ouro:** a ação principal da tela perderia o destaque.

## Consequências

- Positivas: cabeçalhos, cartões e folhas com o mesmo visual, mais leve.
- Negativas / riscos: sem o quadrado, o que é tocável depende de o ícone ser reconhecido.
