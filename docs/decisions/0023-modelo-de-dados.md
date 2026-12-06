# ADR-0023: Modelo de dados local-first

- **Status:** Aceita (alterada por ADR-0028, ADR-0031, ADR-0037, ADR-0042 e ADR-0049)
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S1.1); aprovado pelo usuário
- **Relacionadas:** ADR-0005, ADR-0007, ADR-0009, ADR-0017, ADR-0024

## Contexto

A Sprint 1 precisa de um modelo de dados que sirva ao banco local (Dexie, S1.2), às telas das próximas sprints e
à sincronização (Sprint 5). Os dados vivem no aparelho e o servidor é réplica (ADR-0005); as regras de treino
estão no ADR-0007.

## Decisão

Schemas em `packages/shared/src/modelo/`, com Zod Mini (ADR-0017), usados pelo app e pela API.

### Campos de todo registro
| Campo | Tipo | Para quê |
|---|---|---|
| `id` | UUID v7 gerado no aparelho | criar offline sem colisão; ordena por criação |
| `createdAt`, `updatedAt` | ms desde 1970 (UTC) | `updatedAt` decide conflitos (última escrita vence) |
| `deletedAt` | ms ou `null` | soft delete, para a exclusão sincronizar |
| `deviceId` | id do aparelho | desempate de conflito e diagnóstico |

Instantes são números (`Date.now()`), não texto: comparação direta, índices simples no IndexedDB.

### Entidades
| Entidade | O que é | Pontos principais |
|---|---|---|
| `Exercicio` | exercício da biblioteca ou do usuário | `variacaoDeId` liga a variação ao principal; músculos primários (≥ 1) e secundários; equipamento; `modoCargaPadrao`; `origem` (`biblioteca`/`usuario`); `arquivado` |
| `Programa` | o que a aba Fichas lista | só um `ativo`; `semanasMesociclo` e `deloadACadaSemanas` opcionais; `modeloOrigem` |
| `DiaTreino` | dia do programa ("Treino A") | `ordem` define o rodízio |
| `ExercicioPrescrito` | exercício dentro do dia | `series` (lista de `SeriePrescrita`), descanso, `modoCarga`, regra de progressão, `grupoSuperset` |
| `SeriePrescrita` | série planejada (dentro do prescrito) | tipo; faixa `repsMin`–`repsMax`; carga fixa, RPE alvo ou % 1RM (o que não se aplica fica `null`) |
| `Sessao` | treino executado | programa/dia opcionais (treino livre); início, fim, deload, peso corporal |
| `SerieExecutada` | uma série feita | carga e `modoCarga`, reps, RPE realizado e alvo, tipo; um registro por série |
| `Configuracoes` | registro único (`id = "configuracoes"`) | peso da barra, anilhas (peso × quantidade), descanso padrão, metas de séries semanais por grupo |

### Listas fixas (não são registros)
- **Grupos musculares (16):** peito, costas, trapézio, deltoide anterior, lateral e posterior, bíceps, tríceps,
  antebraços, abdômen, lombar, glúteos, quadríceps, posteriores de coxa, adutores, panturrilhas.
- **Equipamento:** barra, barra W, halteres, kettlebell, máquina, polia, smith, peso corporal, elástico, outro.
- **Tipo de série:** aquecimento, trabalho, top set, back-off, AMRAP, drop set, rest-pause, myo-reps, cluster.
  Superset/biset é agrupamento de exercícios (`grupoSuperset`), não tipo de série.
- **Regra de progressão:** dupla, RPE, percentual, nenhuma.
- **RPE:** 6 a 10, de meio em meio ponto.
- **Modo de carga:** total, por lado ou unilateral (ADR-0024).

### Outras regras
- **Biblioteca com ids fixos** `bib:<slug>`: o seed cria os mesmos registros em todo aparelho, então séries e
  fichas apontam para o mesmo exercício sem depender do sync. Editar ou arquivar um exercício da biblioteca é
  uma escrita normal, que sincroniza pela última escrita.
- **Séries prescritas ficam dentro do exercício prescrito** (editadas juntas na ficha, um registro só).
  **Séries executadas são registros separados** (cada toque em "concluir série" é uma escrita pequena).
- **Nada derivado é guardado:** volume, tonelagem, e1RM, PRs e sugestões são calculados a partir das séries
  executadas (ADR-0007).
- Configurações padrão: barra de 20 kg; anilhas de 25 kg (8), 20, 15, 10, 5, 2,5 e 1,25 kg (4 de cada);
  descanso de 120 s; sem metas de volume.

## Alternativas consideradas

- **Variação como entidade separada:** duplicaria músculos, equipamento e histórico; uma variação se comporta
  como um exercício completo.
- **Grupos musculares como registros editáveis:** flexível, mas complica volume e metas; a lista fixa cobre o uso.
- **Séries prescritas como registros separados:** mais escritas e mais registros para sincronizar, sem ganho.
- **Datas em texto ISO 8601:** legíveis, mas comparação e índice ficam mais caros e sujeitos a formato.
- **Ids sequenciais ou UUID v4:** sequencial colide offline; v4 não ordena por criação.

## Consequências

- Positivas: um modelo só para app, banco local e API; conflitos resolvidos por registro com `updatedAt`.
- Negativas: duas edições da mesma ficha em aparelhos diferentes, offline, perdem a mais antiga por inteiro
  (o exercício prescrito é um registro só). Aceitável para um usuário (ADR-0005).
- Campos novos depois exigem migração leve no Dexie e no Postgres; regras de cálculo ficam fora do modelo.
