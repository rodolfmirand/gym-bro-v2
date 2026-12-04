# ADR-0035: Programa ativo e treino do dia

- **Status:** Aceita (alterada por ADR-0042)
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S2.6); aprovado pelo usuário
- **Relacionadas:** ADR-0021, ADR-0023, ADR-0028, ADR-0029, ADR-0032

## Contexto

A S2.6 pede marcar um programa como ativo e fazer a aba Treinar sugerir o treino de hoje. O modelo de dados já
tem:

- `Programa.ativo`, com só um ativo por vez (ADR-0023);
- `Programa.inicioEm`, que define a semana atual e é preenchido ao ativar (ADR-0028).

Falta decidir:

- como ativar e desativar;
- em que semana o programa começa;
- o que a aba Treinar mostra em cada caso.

Começar e registrar o treino é a S3.1; aqui a aba só mostra o treino.

## Decisão

### Ativar e desativar

- No detalhe do programa, um card no topo mostra o estado.
  - **Inativo:** botão **"Ativar programa"**.
  - **Ativo:** "Programa ativo · semana 2 de 4" (com "deload" quando for o caso). Dois botões: **"Mudar
    semana"** e **"Desativar"**.
- Ao ativar, uma folha pergunta **"Em que semana você está?"**, com uma opção para cada semana do programa. A
  semana 1 vem marcada.
  - O app grava `inicioEm` como a segunda-feira da semana escolhida, contando para trás. Escolher a semana 3 numa
    quarta-feira faz a semana atual ser a 3, e a próxima segunda já é a 4.
  - Isso serve para quem já está no meio de um ciclo ao começar a usar o app.
- "Mudar semana" abre a mesma folha. Serve para ajustar depois de uma semana perdida ou repetida.
- **Só um ativo:** ativar um programa desativa o que estava ativo, na mesma transação. Não há confirmação: dá
  para reverter ativando o outro de novo.
- **Desativar** limpa `ativo`. `inicioEm` fica guardado, mas é perguntado de novo na próxima ativação.
- Excluir o programa ativo deixa o app sem programa ativo.
- Na aba Fichas, o programa ativo fica no topo da lista (já é assim) com a tag **"Ativo"**.
- No detalhe do programa ativo, a semana aberta ao entrar é a **semana atual**, e não mais a semana 1.

### Aba Treinar

- **Sem programa ativo:** o estado vazio atual, com o texto "Ative um programa na aba Fichas" e o botão "Ir para
  Fichas".
- **Com programa ativo:**
  - Cabeçalho com o nome do programa e "Semana 2 de 4" (ou "Semana 4 de 4 · Deload").
  - **Treino de hoje:** o dia da semana atual cujo dia da semana é hoje, num card com:
    - o nome ("Segunda · Push A");
    - os exercícios, com ícone de músculo, nome e resumo da prescrição (como no editor, ADR-0033);
    - o botão **"Ver na ficha"**, que abre o editor do dia.

    Se houver dois dias no mesmo dia da semana, vale o primeiro na ordem, e o outro aparece na lista da semana.

  - **Hoje sem treino** (ex.: domingo): o card mostra **"Hoje é descanso"** e o **próximo treino**, com o dia da
    semana. Se ele cair na semana seguinte do programa, o card diz isso (ex.: "Segunda · Pull A, semana 3").
  - **Esta semana:** abaixo do card, a lista dos outros dias da semana atual, com o dia da semana e a quantidade
    de exercícios. Tocar abre o editor do dia. Assim dá para ver o treino de outro dia (ex.: trocar a quarta pela
    terça).
  - **Dias sem dia da semana** (rodízio, ADR-0028): não há "hoje". A aba mostra só a lista da semana, com o
    título "Qual treino hoje?". O rodízio vai sugerir o próximo dia pelo histórico na S3.1.
- O botão para começar o treino entra na S3.1, no card do treino de hoje.

## Alternativas consideradas

- **Ativar sempre na semana 1, sem perguntar:** mais simples, mas quem já está no meio de um ciclo teria a
  periodização errada até o ciclo virar.
- **Interruptor "Ativo" na lista de Fichas:** mais rápido, mas não tem lugar para escolher a semana.
- **Pedir confirmação ao trocar o programa ativo:** a troca é reversível e não apaga nada.
- **Rodízio sugerindo o próximo dia agora:** depende das sessões registradas, que só existem na Sprint 3.

## Consequências

- Positivas:
  - Abrir o app mostra direto o treino do dia, que é o uso principal.
  - A semana atual respeita a periodização: a semana 3 mostra a carga da semana 3, e o deload aparece na semana
    certa.
- Negativas:
  - A semana avança pelo calendário, não pelos treinos feitos. Uma semana perdida pede "Mudar semana".
  - Até a S3.1, a aba Treinar só mostra o treino, sem registrar.
