# ADR-0030: Prescrição por exercício

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S2.3); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0010, ADR-0023, ADR-0024, ADR-0029

## Contexto

A S2.3 pede a prescrição de cada exercício da ficha:

- séries planejadas com tipo (aquecimento, top set, back-off, AMRAP, drop set, rest-pause, myo-reps, cluster);
- alvo por série: reps fixas ou faixa, carga fixa, RPE/RIR alvo ou % do 1RM;
- descanso por exercício;
- modo de carga do exercício na ficha (ADR-0024).

A ficha deve mostrar a prescrição de forma legível, por exemplo "Agachamento · 1 × 3 @ 8 + 3 × 5 a 80%". O
modelo já guarda isso em `ExercicioPrescrito.series` (ADR-0023). Faltava decidir:

- como editar no celular;
- quais alvos podem ser combinados;
- como o resumo é escrito.

## Decisão

### Tela de prescrição

- **Tocar num exercício** no editor do dia abre a tela de prescrição dele (`…/exercicio/:id`).
- As opções que o toque abria (ADR-0029: mover, superset, ver na biblioteca, remover) passam para o menu ⋮ dessa
  tela. Arrastar pela alça continua na lista do dia. Isto altera o ADR-0029 só nesse ponto.
- **Salva na hora**, sem botão "Salvar", como em Ajustes → Equipamento.
- No topo fica o **resumo** da prescrição, que muda enquanto se edita.
- **Séries:** uma lista numerada.
  - Tocar numa série abre uma folha para editá-la, com "Duplicar série" e "Remover série". Um exercício tem pelo
    menos 1 e no máximo 30 séries.
  - "+ Série" adiciona uma cópia da última.
- **Descanso:** atalhos (1 min, 1:30, 2, 3, 4 e 5 min) e um stepper de 15 em 15 s, de 0 a 30 min.
- **Modo de carga:** total, por lado ou unilateral (ADR-0024), com a explicação de cada um.
- **Notas:** texto livre, para detalhes que o modelo não tem campo, como "cluster 2+2+2, 15 s entre blocos".

### Uma série

- **Tipo:** um dos 9 tipos. Aquecimento nunca conta para volume, e1RM ou PR (ADR-0007).
- **Reps:** fixas (5) ou faixa (8 a 12). No **AMRAP**, as reps são o mínimo esperado ("5+").
- **Alvo de carga:** um só de cada vez, ou nenhum.
  - **Carga fixa** em kg, seguindo o modo de carga: "kg por lado" em halteres.
  - **% do 1RM**, de 30% a 110%. A carga em kg sai do 1RM estimado, na Sprint 4.
- **RPE alvo**, opcional e somável a qualquer alvo de carga: de 6 a 10, com meio ponto. A tela mostra o RIR
  equivalente ("RPE 8 · RIR 2").
- **Rest-pause, myo-reps e cluster** são, por enquanto, só o tipo e as reps da série principal. Os mini-blocos
  ficam nas notas até a execução do treino (Sprint 3) mostrar se precisam de campos próprios.

### Resumo legível

- Séries seguidas iguais se juntam em "N × reps"; grupos diferentes se ligam com " + ".
- **Reps:** "5"; faixa "8–12"; AMRAP "5+".
- **Alvos:** "@ 8" para RPE, "a 80%" para % do 1RM, "com 100 kg" para carga ("com 20 kg por lado" em
  `por_lado`). Exemplo: "3 × 5 a 80% @ 8".
- **Tipo:**
  - Trabalho, top set e back-off não aparecem: a ordem e o alvo já dizem isso.
  - Aquecimento vem antes, com "aquec.": "aquec. 2 × 5 + 1 × 3 @ 8 + 3 × 5 a 80%".
  - Drop set, rest-pause, myo-reps e cluster aparecem entre parênteses: "1 × 12 (drop set)".
- O **descanso** aparece separado: "descanso 2 min".

## Alternativas consideradas

- **Editar todas as séries direto na lista (campos em cada linha):** menos toques para quem já sabe o que quer,
  mas a linha fica apertada a 375 px. A folha por série dá espaço para steppers grandes (ADR-0010).
- **Manter o toque abrindo o menu, com "Editar séries" como uma das opções:** não muda o ADR-0029, mas põe um
  toque a mais no caminho mais usado.
- **Carga fixa e % do 1RM ao mesmo tempo:** um contradiria o outro; é um ou outro.
- **Campos próprios para cluster e myo-reps** (blocos, descanso entre blocos): mais precisos, mas aumentam o
  modelo antes de se saber como a execução vai registrar isso.

## Consequências

- Positivas:
  - Prescrições de força e de hipertrofia cabem no mesmo formato.
  - O resumo é curto e é o mesmo que a aba Treinar vai mostrar.
- Negativas:
  - O toque no exercício deixa de abrir o menu; mover sem arrastar fica um nível mais fundo.
  - Detalhes de cluster e myo-reps ficam em texto livre por enquanto.

## Pendências

- Campos próprios para os blocos de cluster, myo-reps e rest-pause, se a execução (Sprint 3) precisar.
