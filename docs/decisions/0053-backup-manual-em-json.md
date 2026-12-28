# ADR-0053: Backup manual em JSON

- **Status:** Aceita (alterada por ADR-0064)
- **Data:** 2026-12-06
- **Decisores:** Claude (proposta, tarefa S6.4); aprovado pelo usuário
- **Relacionadas:** ADR-0003, ADR-0005, ADR-0009, ADR-0023, ADR-0050

## Contexto

O Postgres da Railway não tem backup automático no orçamento (ADR-0003), e os dados vivem no aparelho
(ADR-0005), que pode ser perdido ou ter o armazenamento limpo pelo navegador. A S6.4 sugere exportar todos os
dados em JSON e pede confirmação de que entra no MVP. "Importar e exportar dados" estava na Fase 3 do backlog.

## Decisão

- Em **Ajustes**, um botão **"Exportar dados"** baixa o arquivo `gymbro-backup-AAAA-MM-DD.json`, gerado no
  aparelho, sem servidor e sem internet.
- O arquivo traz **todos os registros** das tabelas sincronizáveis, inclusive os excluídos (com `deletedAt`), para
  ser uma cópia fiel do banco local; ficam de fora a fila de sync e os valores locais do aparelho (timer, cursor).
- Formato: `{ app: "gymbro", versaoFormato: 1, exportadoEm, versaoApp, tabelas: { <tabela>: [registros] } }`,
  com os registros exatamente como no modelo (ADR-0023).
- **Importar fica fora do MVP.** Com a sincronização (ADR-0050), um aparelho novo já recupera tudo do servidor;
  o arquivo serve de cópia de segurança e pode ser importado numa versão futura (backlog, Fase 3).
- O backlog passa a ter só "importar dados" na Fase 3.

## Alternativas consideradas

- **Backup automático do Postgres:** exige serviço ou plano pago além do orçamento (ADR-0003).
- **CSV por tabela:** bom para planilha, mas perde as listas aninhadas (séries prescritas, anilhas, metas).
- **Exportar e importar juntos:** importar exige decidir conflitos com os dados atuais; sem pressa com o sync.

## Consequências

- Positivas: uma cópia completa a um toque, offline; o formato segue o modelo e pode ser lido por qualquer
  ferramenta.
- Negativas: a cópia é manual; sem importar, restaurar a partir do arquivo exige uma versão futura.
