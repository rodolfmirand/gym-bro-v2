# ADR-0049: Metas de volume por grupo muscular

- **Status:** Aceita
- **Data:** 2026-12-06
- **Decisores:** Claude (proposta, tarefa S4.6); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0010, ADR-0023, ADR-0044, ADR-0048

## Contexto

A S4.6 pede uma meta de séries semanais por grupo muscular, como uma **faixa configurável**, e a comparação no
gráfico de volume (ADR-0048).

O modelo já tem `Configuracoes.metasSeriesSemanais` (ADR-0023), mas com **um número só** por grupo, e não uma
faixa. Ainda não há tela para editar as metas, então nenhum valor foi gravado.

**Pronto quando:** o gráfico mostra se cada grupo está abaixo, dentro ou acima da meta.

## Decisão

### Modelo (altera o ADR-0023)

- `metasSeriesSemanais` passa a ser, por grupo, `{ min, max }`:
  - os dois são inteiros de 0 a 60;
  - `min` não pode passar de `max`.
- Grupo sem meta continua fora do registro.
- **Banco local versão 7:** um número que já esteja gravado (`n`) vira `{ min: n, max: n }`. Na prática não há
  nenhum, porque não havia tela.
- A API ainda não sincroniza as configurações (Sprint 5), então não há nada a migrar no servidor.

### Tela "Metas de volume" (`/ajustes/metas`)

- **Entrada:** um link em Ajustes, abaixo de "Equipamento", com o resumo ("6 grupos com meta" ou "Sem metas").
  O link "Definir metas" do card de volume (ADR-0048) também leva para cá.
- **Lista:** os 16 grupos musculares, na ordem do catálogo. Cada linha mostra a meta ("10–20 séries") ou "Sem
  meta".
- **Tocar num grupo** abre uma folha com:
  - os steppers **Mínimo** e **Máximo**, de 1 em 1, de 0 a 60. Se um passar do outro, o outro acompanha;
  - um grupo sem meta abre com **10 a 20**, a faixa comum na literatura de hipertrofia para um músculo por semana;
  - os botões **"Salvar"** e **"Remover meta"**. "Remover meta" só aparece se o grupo já tem meta.
- **Atalho:** com nenhuma meta definida, a tela oferece **"Usar 10–20 nos grupos principais"**. Ele grava a meta
  em peito, costas, deltoide lateral, bíceps, tríceps, quadríceps, posteriores de coxa e glúteos. Os outros
  grupos ficam sem meta e podem ser editados um a um.

### Comparação

| Situação | Quando | Barra | Texto ao lado |
|---|---|---|---|
| **Abaixo** | séries < mínimo | cinza (texto secundário) | "7,5 / 10–20" e "faltam 2,5" |
| **Dentro** | mínimo ≤ séries ≤ máximo | verde (sucesso) | "14 / 10–20" e um ✓ |
| **Acima** | séries > máximo | vermelho (alerta) | "23 / 10–20" e "3 acima" |

- A comparação usa o valor com as meias séries do secundário (ADR-0044), sem arredondar.
- **Faixa da meta:** atrás de cada barra fica uma faixa clara, do mínimo ao máximo, na mesma escala. Ela mostra o
  alvo mesmo com a barra em zero.
- **Cor nunca sozinha:** cada barra tem o texto e o ícone da situação (seta para baixo, ✓, seta para cima).
- **Resumo no topo do card:** por exemplo "4 dentro · 2 abaixo · 1 acima".
- **Semana em andamento:** "abaixo" é normal no meio da semana. Por isso o texto diz "faltam N", e não usa um tom
  de erro. A cor cinza, e não vermelha, também evita alarme.
- Grupos com meta aparecem mesmo com zero séries. Grupos sem meta só aparecem se tiveram séries, sem cor de
  situação.

### Cores

- O verde (`--color-sucesso`) e o vermelho (`--color-alerta`) já são tokens (ADR-0010). Eles ficam reservados para
  a situação e não são usados como cor de série em outro lugar.
- O contraste das três cores contra a superfície do card é conferido com o validador de paleta antes do commit.

## Alternativas consideradas

- **Manter um número só (meta mínima):** é mais simples, mas a S4.6 pede uma faixa, e o "acima" é o sinal de
  excesso que importa para a recuperação.
- **Metas no próprio card de volume (editar tocando na barra):** fica rápido, mas mistura a leitura com a edição,
  e o toque na barra já mostra o detalhe. Ajustes é onde ficam as configurações (ADR-0023).
- **Vermelho para "abaixo":** pune o meio da semana, quando é natural estar abaixo.
- **Metas pré-preenchidas para todos:** decidiria por um usuário que talvez treine para força e não para volume.
  O atalho fica como opção.

## Consequências

- Positivas:
  - Dá para ver num olhar se cada grupo está no volume pretendido.
  - A meta acompanha qualquer programa, porque não depende da ficha.
- Negativas:
  - A versão 7 do banco local não muda nenhum índice, só o formato de um campo.
  - Um grupo treinado só como secundário soma de meia em meia série e pode ficar "abaixo" mesmo com muito
    trabalho indireto. É a regra do ADR-0007.
