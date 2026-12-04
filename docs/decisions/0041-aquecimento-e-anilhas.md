# ADR-0041: Gerador de aquecimento e calculadora de anilhas

- **Status:** Aceita
- **Data:** 2026-12-04
- **Decisores:** Claude (proposta, tarefa S3.5); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0024, ADR-0031, ADR-0038, ADR-0039, ADR-0040

## Contexto

A S3.5 pede duas ferramentas na tela de execução (ADR-0038):

- um **gerador de aquecimento**: uma rampa até a carga de trabalho, com as séries inseridas como aquecimento;
- uma **calculadora de anilhas**: quais anilhas vão em cada lado, usando a barra e as anilhas de Ajustes
  (ADR-0007, S1.6).

**Pronto quando:** tocar na carga mostra as anilhas por lado, e o aquecimento é gerado em um toque.

Ajustes guarda o peso da barra (padrão 20 kg) e a lista de anilhas, com a **quantidade total** de cada peso, não
de pares.

## Decisão

### Calculadora de anilhas

- **Onde vale:** exercícios com equipamento **Barra**, no modo de carga "total". Barra W e Smith têm barras de
  outro peso, que Ajustes ainda não guarda, então ficam de fora por enquanto: um número errado de anilhas é pior
  que nenhum.
- **Anilhas por lado:** `(carga − barra) ÷ 2`. Cada peso pode ir até `quantidade ÷ 2` vezes de cada lado.
- **Montagem:**
  - as anilhas vão da mais pesada para a mais leve, como se carrega a barra;
  - se a carga exata dá para montar, a calculadora usa o menor número de anilhas;
  - se não dá (falta anilha ou o valor não fecha), ela mostra a carga possível mais próxima abaixo e a mais
    próxima acima.
- **Na tela:**
  - abaixo do stepper de carga, uma linha mostra as anilhas por lado, por exemplo **"Por lado: 20 + 10 + 2,5"**.
    Ela aparece sem toque nenhum e muda junto com a carga;
  - com a carga igual ou menor que a barra, a linha diz **"Só a barra"**;
  - tocar na linha abre a folha **"Anilhas"**, com o desenho da barra carregada (um retângulo por anilha, de
    altura proporcional ao peso), a lista por lado, o peso da barra e o total;
  - quando a carga não fecha, a folha diz o que falta e oferece botões **"Usar 97,5 kg"** e **"Usar 100 kg"**,
    que trocam a carga da série.

### Gerador de aquecimento

- **Onde fica:** no card aberto, um botão **"Gerar aquecimento"** logo abaixo da "Última vez", e o mesmo item no
  menu ⋮ do exercício.
- **Quando dá para usar:** só antes da primeira série do exercício. Depois que uma série foi feita, inserir
  séries no começo mudaria a posição das já registradas (`SerieExecutada.ordem`, ADR-0038). Nesse caso o botão
  some e o item do menu fica desativado, com a explicação.
- **Carga de trabalho:** a carga sugerida para a primeira série de trabalho (ADR-0038). Sem carga sugerida (primeira
  vez e sem carga na ficha), o gerador pede para definir a carga da primeira série antes.
- **Rampa:**

  | Equipamento | Séries de aquecimento |
  |---|---|
  | Barra | barra vazia × 10, 40% × 5, 60% × 3, 80% × 2 |
  | Outros | 50% × 8, 75% × 4 |

  - Com a primeira série de trabalho de até 5 reps (força), a rampa ganha **90% × 1** no fim.
  - **Arredondamento:**
    - na barra, as cargas vão para a carga montável mais próxima abaixo (pela calculadora de anilhas);
    - nos outros equipamentos, para um múltiplo do incremento do equipamento (ADR-0031).
  - **Cortes:** saem da rampa os passos que repetem a carga do anterior, os que ficam abaixo da barra e os que
    chegam à carga de trabalho. Por isso cargas leves geram uma rampa curta, ou nenhuma, e nesse caso o app
    avisa "Carga leve: sem aquecimento".
- **O que muda no treino:**
  - as séries entram no começo do exercício, como **aquecimento**, com carga fixa e reps fixas no plano do
    treino. A ficha não muda;
  - se o plano já tinha séries de aquecimento pendentes (vindas da ficha), elas são substituídas pelas geradas;
  - o descanso depois delas segue a regra de aquecimento (ADR-0040).
- **Sugestão de carga no aquecimento:** numa série de aquecimento com carga fixa, a sugestão é a carga e as reps do
  plano. Assim cada série da rampa mostra a própria carga, e não a da série anterior. Isso ajusta a regra de
  sugestão do ADR-0038 só para o aquecimento.

## Alternativas consideradas

- **Calculadora só ao tocar na carga:** é o que a sprint pede, mas tocar no número já abre o teclado (ADR-0038).
  A linha sempre visível mostra as anilhas sem toque nenhum, e a folha detalhada fica a um toque.
- **Barra W e Smith com o peso da barra comum:** as barras deles costumam pesar outra coisa, e a conta sairia
  errada.
- **Calculadora para halteres e máquinas carregadas com anilha:** halteres de academia têm peso fixo; máquinas
  carregadas variam demais. Ficam para depois, se fizer falta.
- **Gerador a qualquer momento, renumerando as séries feitas:** possível, mas o ganho é pequeno: o aquecimento é
  feito antes da primeira série.
- **Rampa configurável em Ajustes:** mais flexível, mas a rampa padrão atende o MVP. Fica para depois.

## Consequências

- Positivas:
  - As anilhas aparecem sem toque nenhum, e o aquecimento sai em um toque.
  - A rampa respeita as anilhas que a academia tem.
- Negativas:
  - Barra W e Smith ficam sem calculadora até Ajustes guardar o peso dessas barras.
  - Só dá para gerar o aquecimento antes da primeira série do exercício.
