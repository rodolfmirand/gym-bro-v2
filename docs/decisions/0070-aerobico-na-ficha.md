# ADR-0070: Aeróbico na ficha, com meta

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** pedido do usuário; formato proposto por Claude e aprovado pelo usuário
- **Relacionadas:** ADR-0029, ADR-0030, ADR-0037, ADR-0065, ADR-0068

## Contexto

O ADR-0068 deixou o aeróbico na ficha para uma etapa seguinte, e até lá ele não aparece ao adicionar exercícios a um
dia. O usuário tem um dia de corrida no programa e precisa dele. Falta decidir o que se prescreve, já que aeróbico não
tem séries, carga nem descanso.

## Decisão

- **Adicionar:** a tela de adicionar exercícios da ficha ganha as abas Musculação e Aeróbico, como no treino.
- **Meta:** o exercício prescrito ganha `metaAerobica`: duração, distância (se a modalidade tiver), esforço (1 a 10) e
  intervalos (tiros, forte, leve). Tudo é opcional e pode ser combinado; um aeróbico novo começa com 30 minutos.
- **Dois tipos no mesmo registro:** musculação tem séries e `metaAerobica` vazia; aeróbico tem a meta e nenhuma série.
  Aeróbico não tem descanso, modo de carga, progressão nem superset.
- **No treino:** a meta é copiada para o exercício da sessão, como as séries (ADR-0037), e aparece no cartão com a nota
  da ficha. Ela não preenche o que foi feito: a duração vem do cronômetro ou da digitação.
- **Atualizar a ficha** (ADR-0065) passa a comparar também os aeróbicos feitos. Um que entra na ficha leva a duração
  feita, em minutos inteiros, e os intervalos; numa troca, a meta fica.

## Alternativas consideradas

- **Tabela própria para aeróbicos da ficha:** a ordem do dia, a cópia de semanas e o arrastar teriam de juntar duas
  listas.
- **Escolher um só tipo de meta** (tempo ou distância ou intervalos): mais rígido, sem ganho; "40 min com esforço 4" é
  comum.
- **Meta de ritmo e aviso ao chegar no tempo:** ficam para depois.

## Consequências

- Positivas: um dia de corrida, ou esteira depois da musculação, cabe na ficha e abre pronto no treino.
- Negativas: o banco sobe para a versão 11, e toda tela da ficha trata os dois tipos.
