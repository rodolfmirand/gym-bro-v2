# ADR-0047: Histórico, calendário e correção de treinos passados

- **Status:** Aceita (alterada por ADR-0057 e ADR-0072)
- **Data:** 2026-12-04
- **Decisores:** Claude (proposta, tarefa S4.4); aprovado pelo usuário
- **Relacionadas:** ADR-0021, ADR-0028, ADR-0039, ADR-0042, ADR-0044, ADR-0045

## Contexto

A S4.4 pede:

- um calendário com os dias treinados, pulados e de deload;
- a lista das sessões;
- o detalhe de uma sessão, com a opção de editar ou excluir séries depois do treino;
- o histórico por exercício, no detalhe da biblioteca. O ADR-0045 deixou para esta tarefa a lista das últimas
  séries.

Hoje a aba Histórico (ADR-0021) só tem um estado vazio. O resumo do treino (ADR-0042) só aparece ao finalizar.

**Pronto quando:** dá para abrir qualquer treino passado e corrigir um valor.

## Decisão

### Aba Histórico (`/historico`)

**Calendário do mês**

- O título é o mês, por exemplo "Dezembro de 2026". As setas ‹ e › trocam o mês.
  - Não dá para passar do mês atual.
  - Ao abrir a aba, aparece o mês atual.
- A semana vai de **segunda a domingo** (ADR-0028), com as iniciais "S T Q Q S S D".
- **Cada dia mostra o número, com uma marca:**

  | Dia | Marca |
  |---|---|
  | treinado | círculo ouro cheio, com o número escuro |
  | treino de deload | círculo com borda ouro, sem preenchimento |
  | pulado (ADR-0042) | número riscado, em cinza |
  | hoje | anel claro em volta (somado à marca do dia) |

  - Um dia com treino e pulo conta como treinado.
- **Legenda:** abaixo do calendário, "Treino · Deload · Pulado", com as marcas.
- **Resumo do mês:** abaixo da legenda, por exemplo "12 treinos · 2 pulados".

**Selecionar um dia**

- Tocar num dia com registro seleciona o dia, e a lista passa a mostrar só ele.
- Tocar de novo, ou no "×" do filtro, volta ao mês todo.
- Tocar num dia sem registro não faz nada.

**Lista das sessões do mês**

- A mais recente fica em cima. Cada item mostra:
  - a data ("Sex, 4 dez") e o nome do treino ("Treino A", "Treino livre");
  - o programa, quando há, e o selo **"Deload"** quando a sessão é de deload;
  - os números, em uma linha: duração · séries · tonelagem (as regras do ADR-0042);
  - **treino pulado:** o selo **"Pulado"** e nenhum número;
  - **treino em andamento:** o selo **"Em andamento"**. Tocar nele abre a tela do treino.
- Tocar num treino finalizado ou pulado abre o detalhe.
- **Mês sem registro:** "Nenhum treino neste mês".
- **Nenhum treino nunca:** o estado vazio atual.

### Detalhe da sessão (`/historico/:id`)

- É a tela do resumo (ADR-0042), com o mesmo topo, os quatro números, o card de recordes (ADR-0045) e a nota do
  treino. O voltar leva ao Histórico, e não há o botão "Concluir".
- **Séries por exercício:**
  - o card "Exercícios" mostra cada série feita numa linha própria, com o número ou o tipo, como na tela do
    treino (ADR-0039);
  - cada linha mostra "100 kg × 5 @ 8", o troféu se a série bateu recorde e o ícone de nota;
  - o aquecimento aparece, apagado.
- **Menu ⋮ do treino:**
  - **"Nota do treino":** a folha do ADR-0039;
  - **"Excluir treino":** pede confirmação e diz o que se perde ("12 séries em 5 exercícios"). A sessão, os
    exercícios e as séries vão para a lixeira (soft delete), para a sincronização levar a exclusão (ADR-0005).
- **Treino pulado:** o detalhe é o que já existe hoje ("Treino pulado"), sem edição. Excluir um pulo não teria
  efeito, porque a aba Treinar o marcaria de novo (ADR-0042).
- **O resumo de fim de treino** (`/treino/:id/resumo`) ganha as mesmas linhas por série e a mesma edição. A
  diferença entre as duas telas fica só no botão "Concluir" e no destino do voltar.

### Corrigir uma série

- Tocar numa série abre a folha **"Editar série"**, com:
  - os steppers de **carga**, **reps** e **RPE** da tela do treino (ADR-0038, ADR-0039): mesmo passo, mesmo
    teclado numérico, e RPE que pode ficar vazio;
  - a **nota** da série;
  - os botões **"Salvar"** e **"Excluir série"**. Excluir pede confirmação dentro da própria folha.
- Ficam de fora o tipo da série, o modo de carga e a hora. Corrigir esses valores é raro, e cada um muda o
  sentido dos cálculos.
- **Depois de salvar ou excluir:** os números, os recordes (ADR-0045), o e1RM atual e a sugestão de carga
  (ADR-0046) se recalculam sozinhos, porque tudo é calculado a partir das séries. Nada é avisado nem vibra.
- **Sem série nenhuma:** o exercício some do detalhe. Se o treino fica sem série nenhuma, o detalhe diz "Treino
  sem séries" e oferece **"Excluir treino"**.
- Não dá para adicionar uma série depois do treino. Fica para depois, se fizer falta.

### Histórico por exercício (detalhe da biblioteca)

- Abaixo do card "Recordes" fica o card **"Histórico"**. Ele lista as sessões em que o exercício foi feito, da
  mais recente para a mais antiga:
  - a data ("Sex, 4 dez") e as séries de trabalho no formato da "última vez": "100 × 5 · 100 × 5 @ 8";
  - um troféu quando alguma série daquela sessão bateu recorde.
- Aparecem as **10 últimas**. O botão **"Ver mais"** mostra mais 10.
- Tocar numa sessão abre o detalhe dela (`/historico/:id`).
- Sem registro, o card não aparece. O card "Recordes" já mostra o texto de vazio.

### Dados

- Não muda o banco: o calendário lê as sessões pelo índice `iniciadaEm`, e as séries pelo índice `sessaoId`.
- O dia de uma sessão é o dia de `iniciadaEm`, no fuso do aparelho.
- Excluir um treino que tinha um dia da ficha num dia que já passou faz a aba Treinar marcar esse dia como pulado
  (ADR-0042). É o certo: o treino não aconteceu.

## Alternativas consideradas

- **Só a lista, sem calendário:** é mais simples, mas a S4.4 pede o calendário, e ele mostra a frequência num
  olhar.
- **Calendário com rolagem infinita de meses:** é bonito, mas pesa mais e é ruim de usar num celular pequeno. As
  setas bastam.
- **Tocar no dia abre a sessão direto:** confunde quando há dois treinos no dia. O filtro da lista funciona nos
  dois casos.
- **Uma tela de detalhe separada do resumo:** duplicaria o layout. A mesma tela, com duas origens, mantém as duas
  iguais.
- **Editar o tipo, o modo e a hora da série:** são campos raros, e mudam recordes e volume de formas difíceis de
  entender. Ficam fora por enquanto.
- **Reabrir o treino finalizado na tela de execução para corrigir:** a tela foi feita para o treino em
  andamento, e reabrir mexeria no cronômetro e no descanso.

## Consequências

- Positivas:
  - Qualquer treino passado abre em dois toques e se corrige em mais dois.
  - Recordes, gráficos e sugestões ficam certos depois da correção, sem migração.
- Negativas:
  - Para montar a lista do mês, o app lê as séries de cada sessão. Num mês normal (até ~30 sessões) isso é rápido.
  - Esquecer uma série não tem conserto por enquanto, porque não dá para adicionar uma série depois.
