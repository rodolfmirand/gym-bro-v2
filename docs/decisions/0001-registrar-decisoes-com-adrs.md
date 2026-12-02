# ADR-0001: Registrar decisões com ADRs

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário
- **Relacionadas:** —

## Contexto

O projeto é construído com o código gerado por Claude e revisado pelo usuário, ao longo de várias sessões.
Sem um registro escrito, decisões se perdem entre conversas e podem ser refeitas ou contrariadas sem perceber.

## Decisão

Registrar toda decisão relevante como ADR em `docs/decisions/`, seguindo as regras de [`CLAUDE.md`](../../CLAUDE.md)
e o modelo [`0000-template.md`](0000-template.md). O índice fica em [`README.md`](README.md).

## Alternativas consideradas

- **Um único documento de especificação:** fica longo e perde o histórico de por que cada coisa mudou.
- **Só memória do Claude:** não é versionada nem visível para o usuário no repositório.

## Consequências

- Positivas: histórico versionado no git, contexto rápido para novas sessões, revisão fácil pelo usuário.
- Negativas: pequeno custo de escrever um arquivo por decisão.
