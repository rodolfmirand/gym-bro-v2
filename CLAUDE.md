# gym-bro-v2

PWA pessoal de treino de musculação e powerlifting, com o mascote GymBro (triceratops).
Todo o conteúdo do projeto (código, comentários de domínio, docs, UI) é em **PT-BR**.

## Convenções de UI

- Ícones: só Phosphor, pesos `bold` (padrão) e `fill` (estado ativo), importados via `~icons/ph/...` **apenas** em
  `apps/web/src/ui/icones.ts` e usados pelos nomes semânticos de lá (ADR-0016).

## Commits

- Padrão do ADR-0019, conferido pelo `commitlint` no hook `commit-msg`: Conventional Commits **em inglês**,
  **escopo obrigatório** da lista em `commitlint.config.js` (ex.: `feat(web): add rest timer`).
- **Sem co-autor:** nunca adicione `Co-Authored-By` nem outra linha de atribuição em commits ou PRs.
- Exceção à regra de PT-BR: mensagens de commit são em inglês. Prefira um commit por escopo.
- Nunca use `--no-verify`.

## Planejamento (sprints)

O trabalho segue as sprints em [`docs/sprints/`](docs/sprints/README.md) (ADR-0015).
- Trabalhe na ordem das sprints e das tarefas; antes de começar uma tarefa, leia o arquivo da sprint e os ADRs citados nela.
- Uma tarefa só é marcada `[x]` depois que o usuário aprova. Ao fechar a sprint, atualize o status no arquivo e na visão geral.
- Tarefa nova ou mudança de escopo: atualize o arquivo da sprint ou o backlog (com ADR, se for uma decisão).

## Registro de decisões (obrigatório)

Toda decisão de produto, técnica, de regra de negócio ou de design é registrada como **ADR**
(Architecture Decision Record) em [`docs/decisions/`](docs/decisions/README.md).
Os ADRs são a fonte da verdade do projeto: antes de trabalhar numa área, leia os ADRs relacionados.

### Quando criar um ADR
- Escolha ou troca de tecnologia, biblioteca, serviço ou infraestrutura.
- Regra de negócio do treino (cálculos, progressão, volume, PRs, deload...).
- Mudança de escopo (entra ou sai do MVP, muda de fase).
- Identidade visual, mascote, tom de voz, gamificação.
- Qualquer decisão que o usuário tomou, delegou ("decide você") ou que mude o comportamento do app.

Detalhe de implementação reversível e local (nome de variável, estrutura de um componente) **não** precisa de ADR.

### Como registrar
1. Copie [`docs/decisions/0000-template.md`](docs/decisions/0000-template.md) para
   `docs/decisions/NNNN-titulo-em-kebab-case.md`, com o próximo número sequencial de 4 dígitos.
2. Preencha em PT-BR: contexto, decisão, alternativas consideradas e consequências.
3. Adicione uma linha no índice de [`docs/decisions/README.md`](docs/decisions/README.md).

### Status
| Status | Quando usar |
|---|---|
| `Proposta` | Claude sugeriu e o usuário ainda não confirmou. Não implementar algo irreversível com base nela. |
| `Aceita` | O usuário decidiu, confirmou, ou delegou a decisão a Claude. |
| `Adiada` | O usuário deixou o assunto de lado por enquanto; pode voltar a ser `Proposta` depois. |
| `Rejeitada` | Avaliada e descartada (manter o arquivo para histórico). |
| `Substituída por ADR-NNNN` | Uma decisão posterior a substituiu. |

- Decisão delegada pelo usuário ("decide você") entra como `Aceita`, com decisor `Claude (delegado)`.
- Decisão que Claude propõe por iniciativa própria, ou que contraria um pedido do usuário, entra como `Proposta`.

### Regras
- **Nunca reescreva um ADR `Aceita`.** Para mudar a decisão, crie um ADR novo que a substitui e, no antigo,
  altere apenas a linha de status para `Substituída por ADR-NNNN`. Se a mudança for só de uma parte,
  use `Aceita (alterada por ADR-NNNN)`.
- ADRs `Proposta` podem ser editados livremente até serem aceitos ou rejeitados.
- Ao implementar algo que contradiga ou estenda um ADR aceito, crie o ADR **antes** do código.
- Ao concluir uma tarefa que gerou decisões, confira se todas foram registradas e se o índice está atualizado.
