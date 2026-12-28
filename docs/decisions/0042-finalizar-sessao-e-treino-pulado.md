# ADR-0042: Finalizar a sessão, resumo e treino pulado

- **Status:** Aceita (alterada por ADR-0065)
- **Data:** 2026-12-04
- **Decisores:** Claude (proposta, tarefa S3.6); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0023, ADR-0024, ADR-0028, ADR-0035, ADR-0036, ADR-0037, ADR-0040

## Contexto

A S3.6 fecha o ciclo do treino. Ela pede:

- um **resumo** com duração, séries, tonelagem e exercícios;
- o **treino pulado** no dia planejado registrado como pulado;
- **pronto quando:** a sessão finalizada aparece salva e o programa avança para o próximo dia.

O treino do dia segue o calendário (ADR-0035): a semana do programa sai de `inicioEm`, e o dia, do dia da semana.
Cada `DiaTreino` pertence a uma semana do programa, e o ciclo de semanas se repete. No rodízio (dias sem dia da
semana), o ADR-0035 deixou para depois a sugestão do próximo dia pelo histórico.

O ADR-0037 deixou para esta tarefa a sessão esquecida aberta.

## Decisão

### Finalizar

- **Onde fica:**
  - o botão **"Finalizar treino"** fica no fim da tela da sessão, abaixo de "Adicionar exercício";
  - o mesmo item fica no menu ⋮ do treino.
- **Confirmação:** uma folha mostra o que vai ser salvo, por exemplo "12 séries feitas em 5 exercícios".
  - Se ainda há séries pendentes, a folha diz quantas ficam de fora. Elas não são registradas, e o plano da
    sessão continua guardado.
  - Os botões são **"Finalizar"** e **"Continuar treinando"**.
- **Sem nenhuma série feita:** não dá para finalizar. A folha explica e oferece **"Descartar treino"** e
  **"Continuar treinando"**.
- **Fim do treino:**
  - normalmente, `terminadaEm` é o horário em que se toca em "Finalizar";
  - **sessão esquecida:** se a última série foi concluída há mais de 60 min, `terminadaEm` passa a ser o horário
    dessa série, e a folha avisa: "O treino termina na última série, às 19:42". Assim a duração não conta as horas
    em que o app ficou aberto à toa.
- Finalizar encerra o timer de descanso (ADR-0040).
- Depois de finalizar, o app abre o resumo.

### Resumo (`/treino/:id/resumo`)

- **Topo:** "Treino concluído", o nome do dia e a data.
- **Quatro números:**
  - **duração:** `terminadaEm − iniciadaEm`, em `h:mm` ou `mm min` (ADR-0036);
  - **séries:** as séries de trabalho feitas, sem o aquecimento;
  - **tonelagem:** a soma de carga × reps das séries de trabalho, sem o aquecimento. A carga entra pelo total
    movimentado (ADR-0024):
    - `total`: a carga;
    - `por_lado`: a carga × 2;
    - `unilateral`: carga × reps × 2, pelos dois lados;
  - **exercícios:** os que têm ao menos uma série feita.
- **Lista por exercício:** o nome, as séries feitas no formato da "última vez" (ex.: "100 × 6 · 100 × 6 · 97,5 ×
  7") e a tonelagem do exercício.
- A nota do treino aparece, se existir.
- O botão **"Concluir"** volta para a aba Treinar, sem deixar o resumo no histórico de navegação.
- Recordes e o mascote ficam para a Sprint 4.

### O programa avança

- Na aba Treinar, o treino do dia conta como **feito** quando há uma sessão finalizada (não pulada) daquele
  `DiaTreino` na mesma semana do calendário (segunda a domingo).
- **Treino de hoje feito:**
  - o card vira **"Treino de hoje concluído"**, com "Ver resumo";
  - abaixo aparece o **próximo treino**, como num dia de descanso (ADR-0035).
- Na lista **"Esta semana"**, cada dia ganha um selo: **"Feito"** (ouro) ou **"Pulado"**.
- **Rodízio:** o próximo dia sugerido é o que vem depois do último treino finalizado do programa, na ordem da
  semana, voltando ao primeiro depois do último. Ele aparece destacado no topo da lista "Qual treino hoje?",
  com o selo "Próximo".

### Treino pulado

- **Quando conta como pulado:** um dia planejado com dia da semana fica pulado quando a data dele passou e não há
  sessão (em andamento ou finalizada) daquele `DiaTreino` desde a segunda-feira daquela semana.
- **Como é gravado:** como uma `Sessao` com o campo novo **`pulada: true`**:
  - sem exercícios e sem séries;
  - `iniciadaEm` e `terminadaEm` no começo do dia planejado;
  - `deload` da semana.
- **Quando o app verifica:** ao abrir a aba Treinar, olhando os dias desde a ativação do programa até ontem, no
  máximo 14 dias para trás.
  - Para não marcar como pulado o que veio antes de o programa ser ativado, `Programa` ganha o campo
    **`ativadoEm`**, gravado ao ativar.
  - Programas já ativos ganham `ativadoEm` igual ao momento da atualização. Nada é marcado para trás.
- **Id fixo:** o registro do pulo tem o id `pulo:<diaTreinoId>:<AAAA-MM-DD>`. Verificar duas vezes, ou em dois
  aparelhos, não duplica o registro (ADR-0005).
- **Treino feito depois na mesma semana:** se o usuário começa depois, na mesma semana, o treino de um dia que
  ficou pulado (ex.: o de segunda feito na quarta), o registro do pulo daquele dia é apagado. O treino foi
  mudado de dia, não pulado.
- Treinos livres e dias de rodízio nunca ficam pulados.
- O histórico (Sprint 4) mostra os pulos. Nesta tarefa, eles aparecem só no selo da lista da semana.

### Dados

- `Sessao.pulada: boolean`.
- `Programa.ativadoEm: Instante | null`.
- Nova versão do banco local (6):
  - preenche `pulada: false` nas sessões;
  - preenche `ativadoEm` com o momento da atualização nos programas ativos, e com `null` nos outros.
- Isto altera o ADR-0023 (modelo de dados) e o ADR-0035 (aba Treinar e rodízio).

## Alternativas consideradas

- **Pulado calculado na hora, sem registro:** não grava nada, mas o passado mudaria se a ficha fosse editada
  depois (ex.: mover um dia de terça para quarta).
- **Marcar como pulado só no fim da semana:** evita apagar o registro quando o treino é feito depois, mas o pulo
  só apareceria na segunda seguinte.
- **Botão "Pular treino" manual:** é mais um toque, e quem esquece de abrir o app nunca registraria o pulo.
- **Finalizar sem nenhuma série:** guardaria um treino vazio no histórico. Para isso existe o descartar.
- **Avançar o programa por sequência (o próximo dia depois do último feito), também com dias da semana fixos:**
  contraria o ADR-0035, em que o dia segue o calendário. Fica só para o rodízio.

## Consequências

- Positivas:
  - O treino termina com um resumo, e a aba Treinar mostra o que foi feito e o que vem depois.
  - Os pulos ficam registrados sem esforço do usuário, prontos para o histórico e o deload por fadiga
    (ADR-0007).
- Negativas:
  - Até a sincronização (Sprint 5), um aparelho sem as sessões de outro pode marcar como pulado um treino feito
    no outro aparelho. Ao sincronizar, a sessão real deve prevalecer sobre o pulo do mesmo dia.
  - As séries pendentes de um treino finalizado não ficam registradas como "não feitas".
