# ADR-0064: Sem importação do backup

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Usuário
- **Relacionadas:** ADR-0009, ADR-0053, ADR-0062

## Contexto

O app exporta os dados em JSON (ADR-0053), mas não lê o arquivo de volta. O ADR-0062 tirou o servidor e pôs a
importação como prioridade do backlog, porque o arquivo passou a ser a única cópia dos dados.

## Decisão

- **O app não terá importação de dados.** O item sai do backlog.
- **Exportar dados** continua em Ajustes, no mesmo formato, como registro do histórico.

## Alternativas consideradas

- **Importar o backup em JSON:** permitiria recuperar os treinos em outro aparelho. O usuário preferiu não fazer.

## Consequências

- Positivas: menos código e nenhuma regra de conflito entre o arquivo e os dados atuais.
- Negativas / riscos: perder o celular, limpar os dados do navegador ou mudar o endereço do app significa recomeçar
  do zero. O arquivo exportado só serve para consulta fora do app.
