# ADR-0069: Escolher as semanas que se repetem no programa

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** pedido do usuário; formato proposto por Claude e aprovado pelo usuário
- **Relacionadas:** ADR-0028, ADR-0035, ADR-0042

## Contexto

Pelo ADR-0028, depois da última semana o programa recomeça na semana 1. Isso não atende quem quer passar por
semanas de entrada e depois ficar repetindo só uma parte (ex.: a última semana). Hoje a saída é adicionar cópias da
semana ou ajustar a semana à mão. O usuário pediu uma configuração para repetir uma ou mais semanas.

## Decisão

- **`Programa`** ganha `repetirDesde`: a posição da primeira semana que se repete (0 = semana 1). Depois da última
  semana, o programa volta para ela, sem fim. Num programa de 4 semanas:
  - `0`: repete todas, como hoje (é o padrão, também para os programas que já existem);
  - `2`: faz 1, 2, 3, 4 e depois 3, 4, 3, 4…;
  - `3`: faz 1, 2, 3, 4 e depois só a 4.
- **Tela:** no detalhe do programa, a linha **"Repetição"** diz o que se repete e abre uma folha com as opções
  ("Todas as semanas", "Semanas 3 e 4", "Só a semana 4"). Com uma semana só não há o que escolher: a linha avisa que
  ela se repete toda semana.
- **A semana atual não muda** ao trocar a repetição de um programa ativo: o app refaz `inicioEm` a partir dela, como
  em "Mudar semana" (ADR-0035), e os pulos voltam a contar dali (ADR-0042).
- **Remover uma semana** ajusta `repetirDesde` para continuar apontando para a mesma semana; se a removida era ela,
  passa a valer a que ficou no lugar.
- O ADR-0028 passa a `Aceita (alterada por ADR-0069)`.

## Alternativas consideradas

- **Escolher também a última semana que se repete:** as semanas depois dela nunca seriam feitas.
- **Quantidade de repetições por semana** (ex.: semana 1 por 4 semanas, depois a 2): útil para blocos, mas é outra
  necessidade e complica a contagem "semana 2 de 4". Pode entrar depois.
- **Criar cópias das semanas automaticamente:** enche o programa, e mudar um exercício exigiria mudar todas.

## Consequências

- Positivas: não é preciso adicionar semanas nem reativar o programa para continuar treinando.
- Negativas: campo novo e migração do banco local (versão 10). Adicionar ou remover semanas de um programa que já
  deu a volta continua podendo mudar a semana atual, como antes; "Mudar semana" corrige.
