# ADR-0005: Offline-first e estratégia de sincronização

- **Status:** Aceita (alterada por ADR-0062)
- **Data:** 2026-12-02
- **Decisores:** Usuário (dispositivo como prioridade); Claude (delegado: nível de offline e conflitos)
- **Relacionadas:** ADR-0003, ADR-0004, ADR-0006

## Contexto

O usuário definiu que o **dispositivo é a prioridade** (fonte da verdade) e delegou o nível de offline e a
estratégia de conflitos. Academias costumam ter sinal ruim, e o app é usado em mais de um dispositivo.

## Decisão

- **Offline completo:** o treino inteiro funciona sem internet: montar ficha, registrar séries, timer, histórico e gráficos.
- **Fonte da verdade local:** todos os dados vivem no IndexedDB do dispositivo. O servidor é réplica e meio de sync
  entre dispositivos.
- **Fila de envio:** cada alteração local é gravada e enfileirada para envio.
- **Sync push/pull:** um endpoint recebe as alterações locais; outro devolve o que mudou desde o último cursor.
  O sync roda ao abrir o app, ao voltar a conexão e ao terminar o treino.
- **Conflitos:** vence a última escrita, por registro, usando `updated_at` e o id do dispositivo.
- **Exclusões:** soft delete (marca de apagado), para que a exclusão também sincronize.
- **IDs:** gerados no cliente (UUID v7), para criar registros offline sem colisão.

## Alternativas consideradas

- **Só cache offline (leitura):** não atende treinar sem sinal.
- **Merge por campo / CRDT:** complexidade desnecessária para um único usuário.
- **PowerSync / ElectricSQL / Zero self-hosted:** exigem serviço extra na Railway e estouram o orçamento (ADR-0003).

## Consequências

- Positivas: app rápido e confiável na academia; sync simples de entender e depurar.
- Negativas: edições simultâneas do mesmo registro em dois dispositivos offline perdem a mais antiga.
  O armazenamento local pode ser limpo pelo navegador; pedir `navigator.storage.persist()` na instalação.
