# ADR-0037: Iniciar e retomar a sessão de treino

- **Status:** Aceita
- **Data:** 2026-12-03
- **Decisores:** Claude (proposta, tarefa S3.1); aprovado pelo usuário
- **Relacionadas:** ADR-0005, ADR-0023, ADR-0028, ADR-0033, ADR-0035, ADR-0036

## Contexto

A S3.1 pede três coisas:

- começar o treino do dia do programa ativo, outro dia do programa ou um treino livre;
- retomar uma sessão interrompida;
- **pronto quando:** fechar e reabrir o app no meio do treino volta para a mesma sessão.

O modelo do ADR-0023 tem a `Sessao` (início, fim, programa e dia opcionais) e a `SerieExecutada`, que só existe
depois que a série é concluída. Falta um lugar para **o plano da sessão**: quais exercícios e séries ela tem.
Sem isso:

- um exercício adicionado no meio do treino (S3.2) sumiria ao reabrir o app, se ainda não tivesse série feita;
- editar a ficha durante o treino mudaria a sessão em andamento.

## Decisão

### Plano da sessão: nova entidade `ExercicioSessao`

- Ao começar, a sessão **copia** os exercícios do dia da ficha:
  - exercício e exercício prescrito de origem;
  - ordem e superset;
  - séries planejadas (`SeriePrescrita`);
  - descanso, modo de carga e notas.
- Depois da cópia, ficha e sessão são independentes:
  - editar a ficha não muda o treino em andamento;
  - adicionar, remover ou trocar exercícios no treino (S3.2) não muda a ficha.
- Treino livre começa sem exercícios.
- `SerieExecutada` ganha `exercicioSessaoId`, que liga a série ao exercício da sessão. O resto continua igual.
- A sessão guarda `deload` da semana do dia (ADR-0028).
- Nova tabela no banco local (`exerciciosSessao`), que sincroniza como as outras (ADR-0005).
- Isto altera o ADR-0023 na parte de sessão. O ADR-0023 passa a "Aceita (alterada por ADR-0028, ADR-0031 e
  ADR-0037)".

### Onde se começa (aba Treinar)

- **Treino de hoje:** o botão principal do card passa a ser **"Começar treino"**. "Ver na ficha" vira
  secundário.
- **Outro dia do programa:** tocar num dia da lista "Esta semana" abre uma folha com **"Começar este treino"** e
  **"Ver na ficha"**. Isso também vale para o próximo treino num dia de descanso e para o rodízio.
- **Treino livre:**
  - botão **"Treino livre"** no fim da aba;
  - no estado sem programa ativo, vira o botão principal, ao lado de "Ir para Fichas".

### Uma sessão por vez e retomada

- **Só uma sessão fica em andamento** (`terminadaEm` vazio).
- Enquanto há uma sessão em andamento:
  - a aba Treinar mostra no topo o card **"Treino em andamento"** (nome do dia e horário de início) com
    **"Continuar"**;
  - os botões de começar somem;
  - o ícone da aba Treinar ganha um ponto ouro.
- **Ao abrir o app** com uma sessão em andamento, ele vai **direto para a tela da sessão**. Isso só acontece na
  abertura; depois dá para navegar livremente.
- O tempo do treino conta de `iniciadaEm` (ADR-0036, S3.7). Sessão esquecida aberta é tratada ao finalizar
  (S3.6).

### Tela da sessão (`/treino/:id`)

- Na S3.1, a tela mostra:
  - o nome do dia (ou "Treino livre"), o programa e a semana;
  - os exercícios com a prescrição planejada, com ícone de músculo e tag de equipamento (ADR-0033);
  - no menu ⋮, **"Descartar treino"**: pede confirmação e exclui a sessão com os exercícios e as séries dela.
- Registrar as séries entra na S3.2. "Finalizar" entra na S3.6.
- O voltar leva para a aba Treinar, e a sessão continua em andamento.

## Alternativas consideradas

- **Sessão lendo os exercícios direto da ficha, sem cópia:** menos dados, mas o exercício adicionado no treino
  não teria onde ficar, e editar a ficha mudaria o treino em andamento.
- **Plano da sessão dentro do registro da `Sessao` (uma lista):** um registro só, mas cada mudança no treino
  regravaria a sessão inteira, e o sync resolve conflito por registro.
- **Permitir mais de uma sessão em andamento:** não tem uso real numa pessoa só e complica a retomada.
- **Sempre abrir o app na sessão em andamento (a cada troca de aba):** impediria consultar a ficha ou o histórico
  no meio do treino.

## Consequências

- Positivas:
  - O treino fica salvo desde o primeiro toque. Fechar o app, trocar de aba ou o celular reiniciar não perde
    nada.
  - O histórico guarda o que foi planejado em cada sessão, mesmo se a ficha mudar depois.
- Negativas:
  - Uma tabela a mais no banco local e no sync.
  - Melhorar a ficha durante o treino não chega à sessão em andamento.
