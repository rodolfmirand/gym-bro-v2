# ADR-0044: Biblioteca de cálculos (e1RM, volume, tonelagem e arredondamento)

- **Status:** Aceita
- **Data:** 2026-12-04
- **Decisores:** Claude (proposta, tarefa S4.1); aprovado pelo usuário
- **Relacionadas:** ADR-0004, ADR-0007, ADR-0024, ADR-0031, ADR-0041, ADR-0042

## Contexto

A S4.1 pede, em `packages/shared`, os cálculos que alimentam recordes, sugestão de carga e gráficos (S4.2 a S4.6):
e1RM, volume por grupo muscular, tonelagem e arredondamento para as anilhas, com testes unitários.

O ADR-0007 definiu as fórmulas e o ADR-0024, a carga conforme o modo. Faltam detalhes que mudam os números:

- quais tipos de série entram no e1RM;
- o RPE 6, que o app aceita, mas que fica fora da tabela publicada (ela começa no 6,5);
- a série de 1 rep sem RPE, em que a fórmula de Epley dá 3,3% acima da própria carga;
- como arredondar uma carga que não fecha.

O projeto também não tem ferramenta de testes. Os testes da Sprint 3 foram scripts avulsos.

## Decisão

### Onde fica

- Funções puras em `packages/shared/src/calculos/`, usadas pela web e, no futuro, pela API.
- A tonelagem (hoje em `apps/web/src/dados/resumo.ts`) e a calculadora de anilhas (hoje em
  `apps/web/src/dados/anilhas.ts`) passam para lá, sem mudar o comportamento.

### Carga do movimento (ADR-0024)

| Modo | Carga do movimento | Base dos recordes |
|---|---|---|
| `total` | carga | bilateral |
| `por_lado` | carga × 2 | bilateral |
| `unilateral` | carga (do lado que trabalha) | unilateral, separada |

### e1RM

- **Séries que entram:**
  - séries que não são aquecimento, com **1 a 10 reps** e carga maior que zero;
  - ficam de fora as séries de **drop set, rest-pause, myo-reps e cluster**: as reps delas vêm em blocos ou com
    pausas, e o e1RM sairia inflado;
  - entram as séries de trabalho, top set, back-off e AMRAP.
- **Com RPE:** tabela RPE de Tuchscherer (RTS). A tabela só depende das **reps efetivas**, `reps + (10 − RPE)`,
  ou seja, as reps feitas mais as que sobraram. Ex.: 5 reps @ 8 = 7 reps efetivas = 81,1%.
  - e1RM = carga do movimento ÷ percentual.
  - Percentual por reps efetivas:

    | Reps efetivas | % | Reps efetivas | % | Reps efetivas | % |
    |---|---|---|---|---|---|
    | 1 | 100 | 5,5 | 85,0 | 10 | 73,9 |
    | 1,5 | 97,8 | 6 | 83,7 | 10,5 | 72,3 |
    | 2 | 95,5 | 6,5 | 82,4 | 11 | 70,7 |
    | 2,5 | 93,9 | 7 | 81,1 | 11,5 | 69,4 |
    | 3 | 92,2 | 7,5 | 79,9 | 12 | 68,0 |
    | 3,5 | 90,7 | 8 | 78,6 | 12,5 | 66,7 |
    | 4 | 89,2 | 8,5 | 77,4 | 13 | 65,3 |
    | 4,5 | 87,8 | 9 | 76,2 | 13,5 | 64,0 |
    | 5 | 86,3 | 9,5 | 75,1 | 14 | 62,6 |

  - Isso reproduz a tabela publicada (RPE 6,5 a 10, 1 a 12 reps). O **RPE 6**, que fica fora dela, segue a mesma
    regra. Ex.: 10 reps @ 6 = 14 reps efetivas = 62,6%.
- **Sem RPE:** Epley, `carga × (1 + reps / 30)`. Com **1 rep**, o e1RM é a própria carga, para um single não
  "bater" o próprio recorde.
- O cálculo não arredonda. A tela mostra o e1RM com até uma casa decimal.
- Exercícios só com o peso do corpo (carga 0) ficam sem e1RM, porque o app não guarda o peso do corpo na série.

### Volume semanal por grupo muscular

- Cada série registrada que não é aquecimento conta, inclusive drop set e as outras séries especiais.
- **Músculo primário: 1 série; secundário: 0,5.** Um músculo nas duas listas conta só como primário.
- A série unilateral (os dois lados) conta como **uma** série (ADR-0024).
- Os músculos são os do exercício na biblioteca. Cada variação usa os próprios músculos.
- A semana é a do calendário, de segunda a domingo, como na aba Treinar (ADR-0042).

### Tonelagem

- Carga do movimento × reps, e × 2 no unilateral (os dois lados), sem o aquecimento. É a regra do ADR-0024,
  já usada no resumo (ADR-0042).
- Calculada por série, por exercício, por sessão e por semana.

### Arredondamento para as anilhas

- Leva uma carga calculada (sugestão, % do 1RM) para uma carga que dá para montar:
  - **Barra no modo total:** a carga montável mais próxima, pela calculadora de anilhas (ADR-0041), nunca abaixo
    da barra;
  - **outros equipamentos e modos:** o múltiplo mais próximo do incremento do equipamento (ADR-0031), nunca
    abaixo de zero.
- **Empate:** vale a carga de baixo, porque errar para menos é mais seguro.

### Testes

- **Vitest** em `packages/shared`, com arquivos `*.test.ts` ao lado do código e o comando `pnpm test` na raiz.
- Os casos usam exemplos conferidos à mão: valores da tabela RTS, contas de Epley, tonelagem por modo, volume
  com primário e secundário, e montagens de anilhas.
- Os testes da calculadora de anilhas da S3.5 viram testes do Vitest.

## Alternativas consideradas

- **Tabela RTS em formato de matriz (RPE × reps):** dá o mesmo resultado. A tabela pelas reps efetivas é menor, e
  com ela fica evidente como tratar o RPE 6.
- **RPE 6 com Epley:** misturaria duas fórmulas na mesma série conforme o RPE.
- **e1RM com drop set e afins:** as reps depois da queda de carga ou das pausas não são de uma série contínua, e o
  e1RM ficaria alto demais.
- **Epley também no single:** o e1RM de 100 kg × 1 seria 103,3 kg, acima do que foi levantado.
- **Arredondar sempre para baixo:** a sugestão ficaria sistematicamente abaixo da carga calculada.
- **`node:test` com tsx no lugar do Vitest:** não acrescenta dependência, mas o Vitest usa a mesma configuração
  do Vite do projeto, tem asserções melhores e serve depois para os testes da web.

## Consequências

- Positivas:
  - Recordes, sugestões e gráficos usam a mesma conta, num lugar só e testado.
  - O projeto ganha testes automatizados.
- Negativas:
  - Uma dependência de desenvolvimento a mais (Vitest).
  - O e1RM sem RPE (Epley) é menos preciso. A qualidade depende de o usuário registrar o RPE (ADR-0007).
