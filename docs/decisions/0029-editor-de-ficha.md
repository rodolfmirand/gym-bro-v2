# ADR-0029: Editor de ficha

- **Status:** Aceita (alterada por ADR-0030)
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S2.2); aprovado pelo usuário
- **Relacionadas:** ADR-0004, ADR-0007, ADR-0009, ADR-0010, ADR-0023, ADR-0025, ADR-0028

## Contexto

A S2.2 pede o editor de ficha:

- adicionar, renomear, duplicar e remover dias;
- adicionar exercícios da biblioteca;
- reordenar arrastando;
- agrupar em superset/biset;
- duplicar uma semana.

O ADR-0028 deixou para o editor a forma de "aplicar às semanas seguintes", para não repetir a mesma edição em
cada semana. A meta é montar a ficha real de segunda a sábado pelo celular.

## Decisão

### Dias (na tela da semana)

- Tocar num dia abre o **editor do dia** (`/fichas/:id/dia/:diaId`). No topo dele ficam o nome e o dia da semana,
  editáveis.
- Um menu no editor do dia oferece:
  - **Duplicar:** cria uma cópia na mesma semana, no próximo dia livre, com o nome "… (cópia)".
  - **Remover:** pede confirmação e leva os exercícios junto.

### Exercícios do dia

- **"Adicionar exercícios"** abre o seletor da biblioteca: a mesma busca e grade de grupos da ADR-0025. Dá para
  **marcar vários** e adicionar de uma vez ("Adicionar 3"). Os exercícios entram no fim, na ordem em que foram
  marcados.
- **Prescrição inicial** de cada exercício, ajustada depois na S2.3:
  - 3 séries de trabalho de 8 a 12 reps;
  - 2 min de descanso;
  - progressão dupla (ADR-0007);
  - modo de carga do próprio exercício (ADR-0024).
- **Reordenar:**
  - Arrastando pela alça (⋮⋮) à direita de cada exercício, com a biblioteca **@dnd-kit** (MIT). Ela trata toque,
    rolagem automática e teclado.
  - O menu do exercício também tem "Mover para cima/baixo", para quem não quer arrastar.
- **Superset:**
  - No menu do exercício, "Juntar com o próximo" forma um grupo (A, B, C…). Um grupo pode ter 2 ou mais
    exercícios; "Separar" tira o exercício do grupo.
  - Na lista, o grupo aparece com uma barra lateral e a etiqueta "Superset A".
  - Um grupo só vale com exercícios **vizinhos**. Depois de reordenar, o exercício que ficou sozinho sai do grupo.
- **Remover exercício:** pelo menu, sem confirmação. É rápido de adicionar de novo, e a prescrição ainda é a
  padrão até a S2.3.

### Semanas

- **"Duplicar semana"** no card da semana copia aquela semana (dias e exercícios) para uma semana nova no fim.
  O "+ Semana" continua copiando a última.
- **Copiar para as semanas seguintes** (forma do "aplicar às semanas seguintes" do ADR-0028):
  - Um botão no editor do dia abre uma lista das semanas seguintes. Todas vêm marcadas, menos as de deload.
  - Confirmar **substitui** o dia correspondente nessas semanas por uma cópia deste. O dia correspondente é o do
    mesmo dia da semana; para dias sem dia fixo, o da mesma posição. Se a semana não tiver esse dia, ele é criado.
  - É uma ação explícita, não automática: a semana de deload e as semanas com carga diferente não são
    sobrescritas sem querer.

## Alternativas consideradas

- **Arrastar com código próprio (eventos de ponteiro):** sem dependência nova, mas rolagem automática, toque
  longo e teclado dão trabalho e costumam falhar no celular. @dnd-kit/core + sortable pesam cerca de 15 kB
  (gzip) e são o padrão em React.
- **Só botões de subir/descer:** simples e acessível, mas a tarefa pede arrastar. Os botões ficam como
  alternativa no menu.
- **Aplicar às semanas seguintes automaticamente a cada edição:** menos toques, mas apagaria sem aviso os
  ajustes de deload e de progressão de cada semana.
- **Superset por um tipo de série:** o modelo já tem `grupoSuperset` no exercício prescrito (ADR-0023), que
  representa melhor "estes exercícios se alternam".

## Consequências

- Positivas:
  - Dá para montar a semana inteira pelo celular e replicar um dia para o mesociclo todo com um toque.
  - Arrastar funciona bem com o dedo e com o teclado.
- Negativas:
  - Uma dependência nova no app web (@dnd-kit).
  - "Copiar para as semanas seguintes" substitui o dia inteiro: um ajuste feito à mão numa semana seguinte se
    perde se ela estiver marcada.
