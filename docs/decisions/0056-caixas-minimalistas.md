# ADR-0056: Caixas minimalistas

- **Status:** Aceita
- **Data:** 2026-12-06
- **Decisores:** Claude (proposta, tarefa S6.7); aprovado pelo usuário
- **Relacionadas:** ADR-0010, ADR-0016, ADR-0026

## Contexto

O usuário acha as "caixas" do app genéricas, com cara de interface gerada por IA, e quer um visual mais minimalista
sem perder a aparência do app (fundo escuro, ouro, ícones Phosphor). Hoje quase tudo é uma caixa: cada item de lista
tem borda, fundo, cantos de 16 px, um quadrado de ícone à esquerda e uma seta à direita. Os selos ("Ativo",
"Pulado") são pílulas com fundo, e os destaques ("Treino de hoje") são caixas com borda ouro.

## Decisão

Menos contêineres e menos enfeites; a hierarquia vem do texto e do espaço.

1. **Listas sem caixa por item.** Itens navegáveis (programas, modelos, dias, ajustes) ficam direto no fundo,
   separados por uma linha fina (`borda` a 60 %). Ao tocar, a linha ganha o fundo de superfície.
2. **Sem quadrado de ícone decorativo nas linhas.** Saem os ícones genéricos (prancheta, brilho, halteres). Ficam
   só os que informam algo (o músculo do exercício, ADR-0026), sem o quadrado de fundo.
3. **Dia da semana como texto.** "SEG", "TER"... em ouro, numa coluna estreita, no lugar do quadrado.
4. **Selos só com texto.** "Ativo", "Deload", "Feito" e "Próximo" em ouro; "Pulado" em texto secundário. Letra
   pequena, maiúscula e espaçada, sem fundo nem borda.
5. **Títulos de seção** ("Programas", "Esta semana") pequenos, maiúsculos e espaçados, em texto secundário.
6. **Blocos de conteúdo** (componente `Card`: formulários, ajustes, resumos) sem borda: só o fundo de superfície,
   com o título no mesmo estilo de seção.
7. **Destaques** (treino de hoje, em andamento, concluído) sem caixa: um filete ouro à esquerda do texto.
8. **Seta das linhas** menor e mais apagada.
9. **Campos de texto** (inputs, áreas de texto, campos numéricos, steppers) sem borda: só o fundo de superfície; o
   foco ganha um anel ouro fino e o erro um anel vermelho. Os rótulos dos campos usam o mesmo estilo dos títulos de
   seção.
10. **Estado vazio** com o ícone solto, sem o quadrado de fundo. **Números de resumo** (duração, séries, volume) sem
    caixa, com o rótulo pequeno em cima. Avisos curtos (como "copiado") usam o filete ouro à esquerda.
11. **No computador**, as linhas ganham fundo ao passar o mouse, e o painel de edição se separa da página por um
    filete à esquerda, não por uma caixa.

Cores, tipografia, botões e os alvos de toque de 44 px não mudam. A grade de grupos musculares mantém os blocos (o
desenho do músculo é o conteúdo), só sem borda.

## Alternativas consideradas

- **Só tirar as bordas e manter o resto:** muda pouco; o quadrado de ícone e as pílulas continuam com cara de
  modelo pronto.
- **Cartões com sombra e mais cantos:** vai no sentido oposto ao minimalismo pedido.

## Consequências

- Positivas: menos ruído visual, telas mais leves e com identidade própria; menos marcação repetida.
- Negativas / riscos: sem caixa, o que é tocável precisa ficar claro pela seta e pelo toque com fundo; telas com
  muitos blocos dependem do espaçamento para separar as partes.
