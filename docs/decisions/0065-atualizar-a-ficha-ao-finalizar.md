# ADR-0065: Atualizar a ficha com o treino feito

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Usuário (pedir a atualização ao salvar o treino); Claude (regras e tela)
- **Relacionadas:** ADR-0028, ADR-0029, ADR-0037, ADR-0038, ADR-0042, ADR-0046

## Contexto

Trocar, adicionar ou remover exercícios durante o treino mexe só na sessão, nunca na ficha (ADR-0038). Quem troca um
exercício de vez precisa refazer a mudança no editor, em cada semana do programa. O usuário quer que o app ofereça
isso ao salvar o treino.

## Decisão

### Quando pergunta

- Ao finalizar um treino de um dia da ficha, o app compara os exercícios **feitos** com os do dia. Se houver troca,
  exercício novo ou exercício removido, a folha **"Atualizar a ficha?"** abre sobre o resumo.
- O treino já está salvo nesse momento. **"Deixar como está"** não muda nada, e o menu ⋮ do resumo continua com
  "Atualizar a ficha" enquanto houver diferença.
- Treino livre, ou de um dia que não existe mais, não pergunta. Só ter deixado exercícios por fazer também não.

### O que aparece

Cada mudança é um item que dá para desmarcar:

| Mudança   | Quando                                                  | Vem marcada                 |
| --------- | ------------------------------------------------------- | --------------------------- |
| **Troca** | exercício trocado, com ao menos uma série feita do novo | sim                         |
| **Entra** | adicionado no treino, com ao menos uma série feita      | sim                         |
| **Sai**   | removido do treino                                      | sim                         |
| **Sai**   | ficou no treino, mas sem nenhuma série feita            | não: pode ter faltado tempo |

### O que muda na ficha

- **Troca:** mantém a posição, o superset, as séries, as reps, o descanso, a nota e a regra de progressão. O modo de
  carga passa a ser o usado no treino. As cargas fixas e o incremento são limpos, porque eram do outro exercício.
- **Entra:** depois do exercício que veio antes dele no treino, sem quebrar um superset. Leva as séries planejadas no
  treino (sem o aquecimento gerado), o descanso e o modo de carga, com progressão dupla.
- **Sai:** é removido do dia.
- Séries, reps e ordem mudadas no treino **não** vão para a ficha nos exercícios que continuam.

### Em quais semanas

- Com mais de uma semana no programa, dá para escolher **"Todas as semanas"** (padrão) ou só a semana do treino.
- Nas outras semanas, a mudança vale para o dia correspondente (ADR-0029), exercício por exercício: as séries próprias
  de cada semana, como as do deload, continuam. O que não existir na outra semana é ignorado.

## Alternativas consideradas

- **Atualizar sem perguntar:** uma troca por aparelho ocupado mudaria a ficha sem querer.
- **Copiar o dia inteiro para as outras semanas:** apagaria as séries próprias do deload e os ajustes de cada semana.
- **Perguntar na hora da troca:** interrompe o treino, e a pessoa ainda não sabe se vai gostar do exercício.

## Consequências

- Positivas: a ficha acompanha o que é feito na academia, sem passar pelo editor.
- Negativas: um passo a mais ao finalizar um treino que mudou; não há desfazer, a correção é no editor da ficha.
