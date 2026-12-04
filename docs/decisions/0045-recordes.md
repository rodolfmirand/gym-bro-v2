# ADR-0045: Recordes (PRs)

- **Status:** Aceita
- **Data:** 2026-12-04
- **Decisores:** Claude (proposta, tarefa S4.2); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0010, ADR-0012, ADR-0024, ADR-0038, ADR-0042, ADR-0044

## Contexto

A S4.2 pede para detectar quatro tipos de recorde por exercício: 1RM real, e1RM, recorde de reps por carga e
volume da sessão (ADR-0007). Ela também pede para destacar o recorde na hora da série, com feedback de UI, já que o
mascote foi adiado (ADR-0012), e para mostrar os recordes no histórico do exercício.

Unilateral e bilateral têm recordes separados. Total e por lado são comparados pelo total (ADR-0024).

**Pronto quando:** bater um recorde mostra o aviso na hora e ele aparece no histórico do exercício.

Faltam decidir: o que conta como cada recorde, quais séries entram, a primeira vez do exercício, se os recordes
ficam gravados ou são calculados, e como aparecem.

## Decisão

### Os quatro recordes

Todos comparam a série com as séries **anteriores** do mesmo exercício e da mesma base (bilateral ou
unilateral), inclusive as já feitas na mesma sessão. É recorde só quem **supera**: empatar não conta.

| Recorde | Quando a série bate | Exemplo |
|---|---|---|
| **1RM real** | uma série de 1 rep com a maior carga do movimento já feita numa série de 1 rep | 150 × 1, e o melhor single era 145 |
| **e1RM** | o maior e1RM já calculado (ADR-0044) | 130 × 5 @ 8 = 160,3 kg |
| **Reps** | mais reps do que qualquer série anterior com carga **igual ou maior** | 100 × 8, e o melhor com 100 kg ou mais era × 7 |
| **Volume** | a tonelagem do exercício na sessão passa a maior de uma sessão anterior | 3.200 kg, e a maior era 3.000 |

- **Reps com carga igual ou maior:** assim, uma carga nova que é só mais leve que outra já feita com mais reps não
  vira recorde. Ex.: depois de 105 × 3, a série 102,5 × 3 não é recorde.
- **Volume:** é avisado na série que faz a tonelagem da sessão passar a maior anterior, uma vez por sessão.
  Séries anteriores da mesma sessão não entram na comparação, porque a conta é por sessão.

### Séries que entram

- **1RM real, e1RM e reps:** as séries do e1RM (ADR-0044): trabalho, top set, back-off e AMRAP. Ficam de fora o
  aquecimento, o drop set, o rest-pause, o myo-reps e o cluster.
  - O e1RM só vale até 10 reps, como no ADR-0044. O recorde de reps não tem esse limite (ex.: 60 × 15).
  - **Peso do corpo (carga 0):** só o recorde de reps (ex.: a barra fixa com mais reps). O 1RM e o e1RM pedem
    carga.
- **Volume:** a tonelagem da sessão (ADR-0044), sem o aquecimento.
- A carga é a carga do movimento: por lado vale × 2, e o unilateral fica numa base à parte (ADR-0024).
- Cada variação tem os próprios recordes, como o próprio histórico.

### Primeira vez

- Na primeira sessão com o exercício, nada é avisado como recorde: tudo seria recorde, e o aviso perderia o
  sentido. Essas séries passam a ser a referência.
- O mesmo vale por base: a primeira série unilateral de um exercício, depois de várias bilaterais, não é avisada.

### Calculados, não gravados

- Os recordes são calculados a partir das séries registradas, sem tabela nem campo novo no banco.
- Assim, corrigir ou excluir uma série (inclusive no histórico, S4.4) atualiza os recordes sozinho, e a
  sincronização (Sprint 5) não tem recorde para conciliar.
- Uma série é recorde **no momento em que foi feita**: ela é comparada só com as anteriores (pela hora em que foi
  concluída). Um recorde superado depois continua marcado como recorde daquele dia.

### Na hora da série

- Ao concluir uma série que bate um recorde:
  - aparece um aviso em ouro (ADR-0010) dentro do card do exercício, logo abaixo da série, com o troféu:
    **"Recorde de e1RM: 160,3 kg (antes 155,0)"**;
  - se a série bate mais de um, o aviso mostra o principal e conta os outros: "Recorde de 1RM: 150 kg · +2
    recordes". A ordem de importância é 1RM real, e1RM, reps e volume;
  - o celular vibra com um pulso curto e diferente do fim do descanso.
- O aviso some ao concluir a próxima série, ou ao tocar nele.
- A linha da série ganha um **troféu** pequeno ao lado do valor, que fica enquanto ela for recorde do dia.
- Desfazer a série tira o troféu e o aviso.
- Corrigir uma série já feita recalcula o troféu, mas não mostra o aviso nem vibra de novo.

### No resumo do treino

- O resumo (ADR-0042) ganha o card **"Recordes"** quando o treino bateu algum, logo abaixo dos quatro números,
  com uma linha por recorde (ex.: "Agachamento · e1RM 160,3 kg").
- Os quatro números do topo não mudam.

### No histórico do exercício

O card **"Histórico"** do detalhe do exercício (aba Fichas → biblioteca) vira **"Recordes"**:

- **1RM real** e **e1RM**, com a série e a data (ex.: "e1RM 160,3 kg · 130 × 5 @ 8 · 12/03");
- **maior carga por reps**: uma tabela com as reps de 1 a 12 em que há registro, a maior carga feita com aquele
  número de reps ou mais, e a data. É a mesma informação do recorde de reps, lida pelo lado da carga (ex.: "5
  reps · 130 kg");
- **maior volume** de uma sessão, com a data.
- Se o exercício tem série unilateral e bilateral, há uma seção para cada base.
- Sem nenhum registro, o card mantém o texto atual ("Quando você registrar treinos…").
- A lista das últimas séries fica para a S4.4.

## Alternativas consideradas

- **Gravar os recordes numa tabela:** a leitura seria mais rápida, mas corrigir ou excluir uma série deixaria
  recordes errados, e a sincronização teria mais um tipo de registro para conciliar. O histórico de um exercício
  é pequeno, e o cálculo na hora é rápido.
- **Recorde de reps só pela mesma carga exata:** qualquer carga nova (ex.: 101 kg) viraria recorde na primeira
  vez.
- **Avisar recordes na primeira sessão:** todas as séries da primeira vez seriam recorde.
- **Aviso em tela cheia ou com animação:** interrompe o treino. Um aviso dentro do card não tira o foco da
  próxima série.
- **Recorde que deixa de ser recorde quando é superado:** o histórico perderia os marcos do caminho.

## Consequências

- Positivas:
  - O recorde aparece na hora, sem toque a mais, e fica no resumo e no detalhe do exercício.
  - Corrigir uma série errada nunca deixa recorde falso.
- Negativas:
  - Os recordes são recalculados a cada leitura. Se um exercício tiver um histórico muito longo, pode ser
    preciso guardar um resumo em cache.
  - Sem o mascote, a comemoração é discreta.
