# ADR-0026: Ícones de grupo muscular e de equipamento

- **Status:** Aceita (alterada por ADR-0033 e ADR-0056)
- **Data:** 2026-12-02
- **Decisores:** Usuário (pediu um ícone para cada grupo muscular e para cada equipamento); Claude (pesquisa e
  proposta, aprovada pelo usuário)
- **Relacionadas:** ADR-0010, ADR-0014, ADR-0016, ADR-0025

## Contexto

O usuário pediu um ícone para cada um dos 16 grupos musculares na tela da biblioteca (ADR-0025). O ADR-0016
determina que o app use **só Phosphor**, e o Phosphor não tem ícones de músculos.

Pesquisa no Iconify (mais de 200 mil ícones, 2026-12-02): existem ícones soltos de músculo em coleções diferentes
(bíceps no Lucide e no Solar, perna no Healthicons, "abs" no MingCute, peito e ombro no Game Icons), mas nenhuma
coleção cobre os 16 grupos, e misturar coleções dá traços, pesos e estilos diferentes lado a lado. Grupos como
deltoide posterior, lombar, adutores e posteriores de coxa não existem em nenhuma.

Depois, o usuário pediu também um ícone de equipamento em cada exercício da lista ("barra → ícone de barra; halter
→ ícone de halter"). O Phosphor só tem `barbell`; não tem halter, kettlebell, polia nem aparelho.

## Decisão

### Grupos musculares

- Cada grupo muscular tem como ícone um **recorte de uma silhueta anatômica** (frente ou costas) com o grupo
  **aceso em ouro** e o resto do corpo em tom apagado (cor `borda`), sobre o fundo escuro (ADR-0010, ADR-0014).
- Polígonos do corpo adaptados do **react-body-highlighter 2.0.5** (licença MIT, © 2020 GV79). Só os dados
  (cerca de 7 KB) foram copiados para `apps/web/src/ui/anatomia/`, com a licença ao lado. O pacote não é
  dependência: está parado desde 2022 e só os pontos interessam.
- Componente `IconeMusculo` (`apps/web/src/ui/anatomia/IconeMusculo.tsx`):
  - o recorte é calculado a partir das regiões acesas;
  - braços e ombros usam um lado só, com mais zoom, para não ficarem cortados na borda;
  - o deltoide lateral acende só a parte de fora do ombro, já que a silhueta não separa a cabeça lateral.

### Equipamentos
- Ícones da coleção **Iconoven** (MIT, via `@iconify-json/iconoven` e unplugin-icons, como o Phosphor). É a única
  coleção encontrada com um conjunto de academia num estilo só, de traço arredondado parecido com o Phosphor.
- O traço original (1,5) é engrossado para 2 pela classe CSS `traco-forte`, para ter o mesmo peso visual do
  Phosphor bold.
- Mapeamento (`apps/web/src/ui/IconeEquipamento.tsx`):

  | Equipamento | Ícone |
  |---|---|
  | Barra, Barra W | `iconoven:barbell` (não há ícone de barra W) |
  | Halteres | `iconoven:dumbbell` |
  | Kettlebell | `iconoven:kettlebell` |
  | Máquina | `iconoven:lever-pulley` (pilha de peso com roldana) |
  | Polia | `iconoven:hanging-weight` (peso pendurado no cabo) |
  | Smith | `iconoven:squat-rack` |
  | Peso corporal | `iconoven:pull-up-bar` |
  | Elástico | `iconoven:skipping-rope` (dois pegadores com a faixa) |
  | Outro | `ph:dots-three-circle-bold` |

- Aparecem num quadrado à esquerda de cada exercício nas listas e nos chips de equipamento da tela do grupo.

### Regra de ícones
- **Exceção ao ADR-0016 só para grupos musculares (silhueta) e equipamentos (Iconoven).** Todos os outros ícones
  continuam Phosphor. Os do Iconoven também são importados só em `ui/icones.ts`. O ADR-0016 passa a
  `Aceita (alterada por ADR-0026)`.

## Alternativas consideradas

- **Misturar ícones de várias coleções do Iconify:** estilos diferentes e grupos sem ícone.
- **Ícones metafóricos do Phosphor** (ex.: `hand-fist` para bíceps, `sneaker` para panturrilha): não cobrem os
  16 grupos e confundem.
- **Desenhar 16 ícones próprios no estilo do Phosphor:** mais trabalho e resultado incerto; a silhueta mostra
  com precisão qual músculo é.
- **Equipamentos do Hugeicons, Tabler ou Solar:** o Hugeicons tem bons ícones de academia, mas o traço é mais
  fino e o estilo destoa do resto; Tabler e Solar não têm polia nem aparelho.
- **Usar o pacote react-body-highlighter como dependência:** traz componente e estilos que não usamos e está sem
  manutenção.

## Consequências

- Positivas: os 16 grupos têm ícones com o mesmo estilo, reconhecíveis, em ouro como o resto do app. A mesma
  silhueta poderá mostrar o volume por grupo no Progresso (Sprint 4).
- Negativas: uma coleção de ícones a mais no build (só os usados entram no app); os ícones de músculo são mais
  detalhados que os do Phosphor; deltoide anterior e lateral ficam parecidos (a
  diferença é só a parte acesa do ombro).
