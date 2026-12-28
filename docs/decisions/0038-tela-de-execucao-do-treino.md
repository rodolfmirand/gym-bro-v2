# ADR-0038: Tela de execução do treino

- **Status:** Aceita (alterada por ADR-0041, ADR-0046 e ADR-0065)
- **Data:** 2026-12-03
- **Decisores:** Claude (proposta, tarefa S3.2); aprovado pelo usuário
- **Relacionadas:** ADR-0010, ADR-0023, ADR-0024, ADR-0030, ADR-0031, ADR-0033, ADR-0037

## Contexto

A S3.2 transforma a tela da sessão (ADR-0037) no lugar onde o treino é registrado. Ela pede:

- as séries prescritas de cada exercício, com a "última vez" visível;
- concluir a série com **um toque**, repetindo a carga e as reps planejadas ou da última vez;
- steppers grandes de carga e reps, com o teclado numérico como alternativa;
- adicionar, remover e reordenar séries e exercícios, e trocar por uma variação;
- trocar o modo de carga na hora (ADR-0024);
- **pronto quando:** uma série é registrada com um toque e uma edição de carga leva no máximo dois.

O app é usado com uma mão, com pressa, no intervalo entre séries (ADR-0010). RPE, tipos de série e notas são da
S3.3; o timer de descanso, da S3.4.

## Decisão

### Estrutura da tela

- Uma lista de **cards, um por exercício**, na ordem da sessão. Exercícios de superset ficam juntos, com a
  letra.
- O **exercício atual** fica aberto, e os outros ficam fechados, mostrando o progresso ("2 de 3 séries"). Tocar
  num card fechado abre esse card.
- O exercício atual é o primeiro com série pendente. Num **superset**, o atual alterna entre os exercícios do
  grupo: depois da série 1 do A1 vem a série 1 do A2, e então a série 2 do A1.
- No topo de cada card aberto aparece a **"Última vez"**, com as séries da sessão anterior em que o exercício
  foi feito (ex.: "100 × 5 · 100 × 5 · 95 × 6"). Na primeira vez, aparece "Primeira vez".

### Séries e o painel da série atual

- Cada série planejada é uma linha compacta, com:
  - o número e o tipo ("Aquec.", "Top set" etc.);
  - o alvo da ficha (ex.: "8–12 · 80%");
  - a carga e as reps feitas, ou as sugeridas em cinza enquanto está pendente.
- A **série atual** (a primeira pendente do exercício atual) abre um **painel** com:
  - **stepper de carga** grande. O passo é o incremento do equipamento (ADR-0031): 2,5 kg na barra, 2 kg nos
    halteres, 5 kg em máquina e polia;
  - **stepper de reps** grande, de 1 em 1;
  - tocar no número abre o **teclado numérico** para digitar o valor;
  - o **modo de carga** em três opções ("kg", "kg por lado", "um lado"). Em "por lado", o total aparece ao
    lado (ADR-0024). Trocar o modo vale para esta série e para as pendentes do exercício;
  - o botão **"Concluir série"**, grande, de largura total.
- Assim, **concluir é um toque** ("Concluir série"), e **ajustar a carga e concluir são dois** ("+" e
  "Concluir").
- **Valores sugeridos** de cada série pendente, nesta ordem:
  1. **carga:** a da série anterior feita hoje no mesmo exercício e do mesmo tipo; senão, a carga fixa da ficha;
     senão, a da mesma série da última vez; senão, vazio;
  2. **reps:** as da série anterior feita hoje, do mesmo tipo; senão, as da mesma série da última vez; senão, o
     mínimo da faixa da ficha.

  A sugestão pela regra de progressão (ADR-0031) substitui isso na Sprint 4.

- Valores alterados e ainda não concluídos ficam só na tela. Ao concluir, viram uma `SerieExecutada`.
- **Série feita:**
  - tocar no ✓ de uma série feita **desfaz** a série, que volta a pendente com os mesmos valores;
  - tocar na linha abre o painel para corrigir a carga, as reps ou o modo.
- A série concluída guarda o tipo e o RPE alvo da ficha. O RPE realizado entra na S3.3.

### Mudanças durante o treino

Todas mexem só no plano da sessão (`ExercicioSessao`, ADR-0037), nunca na ficha.

- No menu ⋮ de cada exercício:
  - **Adicionar série:** copia a última série planejada;
  - **Remover série:** remove a última série pendente;
  - **Trocar por variação:** lista o exercício principal e as variações dele (ADR-0027). As séries já feitas
    continuam com o exercício de antes;
  - **Subir** e **Descer:** reordenam o exercício;
  - **Remover exercício:** pede confirmação se houver séries feitas, que também são excluídas.
- No fim da lista, **"Adicionar exercício"** abre o mesmo seletor da ficha (S2.2). Os exercícios entram no fim,
  com 3 séries de trabalho e a prescrição padrão da ficha (ADR-0030).

### Dados

- `SerieExecutada.ordem` é a posição da série no plano do exercício. Cada série planejada tem no máximo uma
  executada.
- Para a "última vez", a busca usa o índice `[exercicioId+concluidaEm]` e pega a sessão mais recente, fora a
  atual, que tem séries daquele exercício.

## Alternativas consideradas

- **Um exercício por tela, passando de um para outro:** foco máximo, mas fica difícil ver o treino todo e
  voltar a um exercício.
- **Steppers em todas as linhas:** a 375 px não cabem carga, reps, os botões de + e − e o ✓ numa linha só.
- **Editar a carga numa folha separada:** precisaria de três toques (abrir, ajustar, confirmar).
- **Guardar os valores alterados e não concluídos no banco:** sobreviveriam ao app fechar, mas cada toque no
  stepper seria uma escrita e entraria na fila de sync.

## Consequências

- Positivas:
  - Registrar a série como planejado é um toque só, e ajustar a carga é um toque a mais.
  - A tela mostra o treino inteiro, com o exercício da vez em destaque.
- Negativas:
  - Os valores alterados e não concluídos se perdem se o app fechar. As séries concluídas nunca se perdem.
  - A sugestão de carga ainda é simples (repete a última vez) até a Sprint 4.
