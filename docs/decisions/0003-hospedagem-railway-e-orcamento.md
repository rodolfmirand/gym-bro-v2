# ADR-0003: Hospedagem na Railway com orçamento de até US$ 5/mês e Postgres

- **Status:** Substituída por ADR-0062
- **Data:** 2026-12-02
- **Decisores:** Usuário
- **Relacionadas:** ADR-0002, ADR-0004

## Contexto

O usuário quer hospedar na Railway e tem custo baixo como prioridade número 1.

## Decisão

- Toda a infraestrutura roda **dentro da Railway**, sem serviços de terceiros para sync ou backend.
- Orçamento máximo de **US$ 5/mês** (plano Hobby, que inclui US$ 5 de uso).
- Banco de dados: **PostgreSQL** (serviço gerenciado da Railway).
- Backups automáticos: não, por enquanto.

## Alternativas consideradas

- **Serviços de sync de terceiros (PowerSync Cloud, Dexie Cloud, etc.):** descartados por decisão do usuário.
- **SQLite/libSQL:** descartado; o usuário escolheu Postgres.

## Consequências

- Positivas: um só provedor, cobrança previsível.
- Negativas: o orçamento limita a quantidade de serviços. Na Railway, a memória custa cerca de US$ 10 por GB/mês,
  então o ideal é 1 serviço de aplicação + 1 banco (ver ADR-0004).
- Riscos: sem backup automático, perder o banco perde o histórico do servidor. Como o dispositivo guarda tudo
  localmente (ADR-0005), o risco é mitigado, mas um export manual deve entrar no roadmap.
