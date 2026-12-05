# ADR-0046: Sugestão de carga pela regra de progressão

- **Status:** Aceita
- **Data:** 2026-12-04
- **Decisores:** Claude (proposta, tarefa S4.3); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0024, ADR-0030, ADR-0031, ADR-0038, ADR-0041, ADR-0044

## Contexto

A S4.3 pede para calcular a carga da próxima sessão pela regra de cada exercício (ADR-0031), arredondada para as
anilhas (ADR-0044). A sugestão aparece na tela de execução com o motivo, por exemplo "bateu o topo da faixa:
+2,5 kg".

Hoje a sugestão segue o ADR-0038: a série anterior feita hoje, a carga fixa da ficha ou a da última vez. O ADR-0038
já previa que a regra de progressão assumiria na Sprint 4. Também ficaram pendentes:

- a carga em kg das séries com **% do 1RM** (ADR-0030);
- de onde vem o **1RM de referência** (pendência do ADR-0031).

**Pronto quando:** a sugestão aparece pré-preenchida e o usuário pode aceitar ou mudar.

## Decisão

### De onde vem a regra

- A regra e o incremento são os do **exercício da ficha** de origem (`exercicioPrescritoId`), lidos na hora.
- **Sem regra:** é o caso do treino livre, do exercício adicionado durante o treino e da regra "Nenhuma". A
  sugestão continua como no ADR-0038.

### Sessão de referência

- A **progressão dupla** compara com a última sessão em que o exercício foi feito, **sem contar as de deload**.
  Assim, a semana depois do deload não parte das cargas leves.
- **No treino de deload, a regra não roda:**
  - vale o que a ficha da semana de deload diz (carga fixa ou %);
  - sem alvo na ficha, a carga da última vez.

### e1RM atual

O RPE alvo e o % do 1RM precisam de um 1RM de referência: o **e1RM atual**.

- É o maior e1RM (ADR-0044) das séries do exercício feitas **nos últimos 28 dias**, antes deste treino, na mesma
  base (bilateral ou unilateral, ADR-0024).
- Sem nenhuma série nesse período, vale o maior e1RM da última sessão que teve um.
- Sem nenhum e1RM, não há carga calculada, e a sugestão segue o ADR-0038.
- Não usa o recorde de todos os tempos: depois de uma pausa, ele daria uma carga pesada demais.

### Progressão dupla

A faixa de reps de cada série vem da ficha (ADR-0031). A comparação é série a série, com a mesma série da sessão
de referência (pela posição).

- **Sobe a carga** quando todas as séries de trabalho da referência chegaram ao **topo da faixa**:
  - carga = a carga daquela série + o incremento;
  - reps = o mínimo da faixa.
- **Senão, mantém a carga:**
  - carga = a mesma da série na referência;
  - reps = as da referência **+ 1**, até o topo da faixa.
- Com reps fixas (ex.: 3 × 5), o topo é o próprio número. Por isso a regra vira progressão linear: fez as 5 em
  todas as séries, a carga sobe.
- A regra nunca desce a carga. Falhar várias vezes é assunto do deload por fadiga (Fase 2).

### RPE alvo

- Em cada série com RPE alvo, carga = e1RM atual × % da tabela RTS para as reps sugeridas e o RPE alvo
  (ADR-0044).
  - Ex.: e1RM de 140 kg, 5 reps @ 8 → 81,1% → 113,5 kg → **112,5 kg** na barra.
- As reps sugeridas seguem a ordem do ADR-0038.
- Séries sem RPE alvo seguem o ADR-0038.

### % do 1RM

- Em toda série com % do 1RM, carga = e1RM atual × %, **seja qual for a regra**. O % é um alvo de carga da ficha,
  como a carga fixa (ADR-0030).
- Se a série também tem RPE alvo e a regra é "RPE alvo", vale o RPE.
- Um 1RM informado à mão, ou "training max", fica no backlog. Ele precisaria de um campo novo no exercício.

### Arredondamento e modo de carga

- Toda carga calculada passa por `arredondarCarga` (ADR-0044):
  - **na barra, no modo total:** as anilhas;
  - **nos outros casos:** o incremento do exercício da ficha, ou o padrão do equipamento.
- O cálculo usa a carga do movimento (ADR-0024). O resultado volta para o modo de carga do exercício: no modo por
  lado, a carga é dividida por 2, e o arredondamento é por lado.
- **Referência em outra base:** se a série da referência é unilateral e o exercício agora é bilateral (ou o
  contrário), a progressão dupla não tem referência. A sugestão segue o ADR-0038.

### Ordem da sugestão (altera o ADR-0038)

**Carga:**

1. aquecimento com carga fixa: a do plano (ADR-0041);
2. a série anterior feita hoje, do mesmo tipo. Se o usuário mudou a carga na série 1, a série 2 acompanha;
3. a regra: a progressão dupla, ou o RPE alvo;
4. o % do 1RM da ficha × o e1RM atual;
5. a carga fixa da ficha;
6. a mesma série da última vez;
7. vazio.

**Reps:**

1. a progressão dupla;
2. a série anterior feita hoje, do mesmo tipo;
3. a mesma série da última vez;
4. o mínimo da faixa da ficha.

### Na tela

- O valor sugerido já vem nos steppers da série, como hoje:
  - **aceitar** é tocar em "Concluir série";
  - **mudar** é usar os steppers ou o teclado.
- No card aberto, logo abaixo da "Última vez", uma linha **"Progressão"** mostra o motivo:

| Situação | Texto |
|---|---|
| Dupla, subiu | **"Bateu 12 reps em todas as séries: +2,5 kg"** |
| Dupla, manteve | **"Mesma carga; busque mais reps, até 12"** |
| Dupla, reps fixas | **"Fez as 5 reps em todas as séries: +2,5 kg"** |
| RPE alvo | **"Carga para o RPE alvo pelo e1RM de 140 kg"** |
| % do 1RM | **"Carga pelo % do e1RM de 150 kg"** |

- Sem referência (primeira vez, ou só deload antes) ou sem regra, a linha não aparece.
- **No deload:** a linha diz **"Deload: sem progressão hoje"**.

### Onde fica o cálculo

- Funções puras em `packages/shared/src/calculos/progressao.ts`, com testes:
  - e1RM atual;
  - progressão dupla;
  - carga pelo RPE e pelo %.
- A web só junta os dados e escolhe a ordem.

## Alternativas consideradas

- **Progressão dupla série a série, sem esperar todas:** cada série sobe quando bate o topo. É mais rápido, mas em
  séries iguais (3 × 8–12) deixa cargas diferentes entre as séries, o que é estranho para a maioria dos
  programas.
- **Reps sugeridas iguais às da última vez:** o usuário não teria um alvo para bater. "+1 rep" dá uma meta
  clara, e o topo da faixa limita.
- **e1RM pelo recorde de todos os tempos:** nunca desce, então depois de uma pausa ou lesão a carga sairia alta
  demais.
- **e1RM só da última sessão:** varia muito de um dia para o outro, e um dia ruim derrubaria a sugestão seguinte.
- **A regra vence a série feita hoje:** ignora o ajuste que o usuário acabou de fazer na série anterior.
- **Copiar a regra para o exercício da sessão (banco v7):** deixaria a sessão independente da ficha, mas pede uma
  migração. A regra só importa enquanto o treino está aberto.

## Consequências

- Positivas:
  - A carga certa já vem preenchida, e concluir a série continua sendo um toque.
  - O motivo deixa claro por que a carga subiu ou não.
  - As séries com % da ficha passam a ter carga.
- Negativas:
  - A qualidade da sugestão pelo RPE e pelo % depende de registrar o RPE (ADR-0007).
  - Mudar a regra na ficha durante o treino muda a sugestão das séries pendentes.
  - A regra não reduz a carga sozinha, nem depois de várias falhas.
