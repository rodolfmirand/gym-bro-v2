# ADR-0048: Gráficos de progresso

- **Status:** Aceita
- **Data:** 2026-12-06
- **Decisores:** Claude (proposta, tarefa S4.5); aprovado pelo usuário
- **Relacionadas:** ADR-0004, ADR-0010, ADR-0024, ADR-0028, ADR-0044, ADR-0046, ADR-0049

## Contexto

A S4.5 pede três gráficos na aba Progresso, com filtro de período:

- o e1RM por exercício ao longo do tempo;
- a tonelagem por sessão ou por semana;
- as séries semanais por grupo muscular.

O ADR-0004 escolheu o **Recharts**, mas ele ainda não está instalado. Hoje a aba Progresso só tem um estado vazio.

**Pronto quando:** os gráficos dos três levantamentos principais refletem os treinos registrados.

## Decisão

### Biblioteca

- **Recharts**, como no ADR-0004.
- A aba Progresso é carregada só quando é aberta (`lazy` na rota), para o Recharts não pesar na abertura do app.

### Aba Progresso (`/progresso`)

- No topo, um **filtro de período** numa linha de chips: **4 semanas · 3 meses · 6 meses · 1 ano · Tudo**.
  - O padrão é **3 meses**.
  - O filtro vale para o e1RM e a tonelagem. O volume é semanal e tem a própria troca de semana.
  - O período escolhido fica no endereço (`?periodo=3m`), como o mês do Histórico (ADR-0047).
- Abaixo do filtro vêm três cards, nesta ordem: e1RM, tonelagem e séries por grupo muscular.
- **Nenhum treino registrado:** o estado vazio atual.

### Card "e1RM"

- **Exercício:**
  - os chips **Agachamento livre · Supino reto · Levantamento terra** escolhem o exercício;
  - o chip **"Outro"** abre uma folha com os exercícios que têm histórico, com busca;
  - o exercício escolhido fica no endereço (`?exercicio=…`). O padrão é o agachamento.
- **Destaque no topo:** o e1RM atual (ADR-0046), por exemplo **"152,5 kg"**, e a variação no período, por exemplo
  "+7,5 kg em 3 meses".
- **Gráfico de linha:**
  - um ponto por sessão, com o **maior e1RM da sessão** (ADR-0044);
  - o eixo x é a data e o eixo y é o e1RM em kg;
  - linha em ouro, de 2 px, com pontos de 8 px.
- **Base:** a base de recordes do modo de carga padrão do exercício (ADR-0024). Um exercício unilateral mostra a
  base unilateral.
- **Tocar num ponto** mostra a data, o e1RM e a série que o gerou ("12/11 · 129,5 kg · 105 × 5 @ 8").
- **Sem série com e1RM no período:** "Sem e1RM no período". O e1RM pede de 1 a 10 reps e carga (ADR-0044).

### Card "Tonelagem"

- **Alternância:** "Por semana" (o padrão) ou "Por sessão".
- **Gráfico de barras:**
  - uma barra por semana (de segunda a domingo, ADR-0028) ou por sessão;
  - barras em ouro, com o topo arredondado e 2 px de espaço entre elas;
  - a tonelagem segue o ADR-0044: sem aquecimento, e o por lado entra × 2.
- **Por semana:** as semanas sem treino aparecem como zero, para mostrar os buracos.
- **Tocar numa barra:**
  - por semana: o período, a tonelagem e o número de treinos ("30/11 a 6/12 · 12.400 kg · 3 treinos");
  - por sessão: o nome do treino e a data.
- **Destaque no topo:** a média semanal no período.

### Card "Séries por grupo muscular"

- Mostra **uma semana**: ao abrir, a semana atual, com as setas ‹ e › para trocar. Não dá para passar da semana
  atual.
  - O título é "Esta semana" ou o período, por exemplo "23 a 29 nov".
  - Na semana atual aparece "semana em andamento".
- **Uma barra horizontal por grupo muscular:**
  - os números seguem o ADR-0044: primário 1, secundário 0,5, sem aquecimento;
  - o número fica no fim da barra, por exemplo "7,5";
  - os grupos seguem a ordem fixa do catálogo, e não a ordem pelo valor, para cada grupo ficar sempre no mesmo
    lugar;
  - aparecem os grupos com alguma série na semana e os que têm meta (ADR-0049).
- **Sem meta:** as barras são em ouro, e um link **"Definir metas"** leva a Ajustes.
- **Com meta:** as cores e a faixa da meta seguem o ADR-0049.

### Regras de desenho (para os três)

- **Um eixo y por gráfico.** Nunca dois eixos no mesmo gráfico.
- **Grade discreta:** linhas horizontais na cor da borda, eixos com texto secundário e números com `tabular-nums`.
- **Legenda:** cada gráfico tem uma série só, então o título do card diz o que é, e não há legenda.
- **Toque:** o alvo do toque é a coluna inteira da data ou da barra, e não só o ponto.
- **Acessibilidade:** cada gráfico tem uma tabela com os mesmos valores, escondida na tela e lida pelo leitor de
  tela.
- **Cores:** vêm dos tokens do tema (ADR-0010), e só há tema escuro.

### Dados

- Tudo é calculado das séries registradas, como os recordes (ADR-0045). Nada é gravado.
- As consultas usam os índices que já existem: `[exercicioId+concluidaEm]` para o e1RM, e `iniciadaEm` nas
  sessões para a tonelagem e o volume.
- Corrigir ou excluir uma série no Histórico (ADR-0047) atualiza os gráficos sozinho.

## Alternativas consideradas

- **Gráficos em SVG próprio, sem biblioteca:** dariam um bundle menor e controle total, mas cada eixo, toque e
  escala seria código nosso. O ADR-0004 já escolheu o Recharts, e a carga só na aba resolve o peso.
- **Os três levantamentos num só gráfico de e1RM:** a comparação fica fácil, mas três linhas num celular de 375 px
  se embolam. Um exercício por vez, trocado por chip, é mais legível.
- **Volume como média semanal do período:** esconde a semana atual, que é a que se quer acompanhar contra a meta.
- **Ordenar os grupos pelo volume:** o grupo muda de lugar a cada semana, e a comparação entre semanas fica
  difícil.

## Consequências

- Positivas:
  - O progresso nos três levantamentos fica visível num olhar, sem tela nova.
  - A aba só pesa quando é aberta.
- Negativas:
  - O Recharts aumenta o build, mas o peso fica num pedaço separado, baixado ao abrir a aba.
  - Com anos de histórico, o filtro "Tudo" pode ficar lento. Se acontecer, o resumo por semana pode ir para cache.
