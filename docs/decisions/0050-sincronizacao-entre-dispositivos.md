# ADR-0050: Sincronização entre dispositivos (servidor, protocolo e cliente)

- **Status:** Aceita (alterada por ADR-0051)
- **Data:** 2026-12-06
- **Decisores:** Claude (proposta, Sprint 5); aprovado pelo usuário
- **Relacionadas:** ADR-0003, ADR-0004, ADR-0005, ADR-0006, ADR-0018, ADR-0023

## Contexto

A Sprint 5 liga os aparelhos pelo servidor. O ADR-0005 já fixou o essencial: o aparelho é a fonte da verdade,
o servidor é réplica, há uma fila de envio, um push e um pull por cursor, e vence a última escrita por registro
(`updatedAt`, com o `deviceId` no desempate). As exclusões são soft delete, e os ids nascem no aparelho (ADR-0023).
Toda escrita do app já passa pelo repositório, que grava o registro e a pendência na fila na mesma transação.

Falta decidir como o servidor guarda os registros, o formato do push e do pull, a ordem dos passos no cliente,
o primeiro sync de um aparelho e como o status aparece. O Postgres da Railway já existe e responde em
`/api/saude` (S0.6).

## Decisão

### Servidor: uma tabela de registros em JSON
- Uma tabela única `registros`, com chave `(tabela, id)`: o registro inteiro em `dados` (`jsonb`) e, em colunas,
  o que o sync precisa comparar e filtrar: `updated_at`, `device_id`, `deleted_at` e `cursor`.
- Isso **troca o "tabelas Drizzle espelhando o modelo" da S5.1**: o servidor é réplica (ADR-0005) e nunca
  consulta os campos de treino, então colunas por campo só trariam uma migration no Postgres a cada campo novo
  do modelo (como as v3 a v7 do Dexie) sem ganho. A validação continua com os schemas Zod compartilhados.
- O `cursor` vem de uma sequência do Postgres e é renovado a cada escrita aceita. Os pushes rodam um de cada
  vez (trava `pg_advisory_xact_lock`), para que a ordem do cursor seja a ordem de gravação e o pull nunca pule
  um registro.
- Um `servidorId` aleatório, gravado em `servidor_meta` na primeira subida, identifica o banco. Se o banco for
  recriado, o id muda e os aparelhos sobem tudo de novo (ver "Primeiro sync").

### Protocolo (com a chave do ADR-0006)
- `POST /api/sync/push` com `{ registros: [{ tabela, registro }] }`, até 500 por chamada. Cada registro é
  validado pelo schema da sua tabela e gravado só se vencer o que o servidor tem: `(updatedAt, deviceId)` maior,
  com o `deviceId` comparado byte a byte (collation `C`). Resposta: quantos foram aceitos, quantos o servidor
  já tinha em versão igual ou mais nova, e a lista dos inválidos com o motivo.
- `GET /api/sync/pull?desde=<cursor>`, até 1.000 registros por página, em ordem de cursor. Resposta:
  `{ registros, cursor, temMais, servidorId }`.
- Exclusão é um registro com `deletedAt`, que sobe e desce como qualquer outro. Nada é apagado de verdade.

### Cliente
- **Ordem:** pull de todas as páginas, depois push da fila. Como vence a última escrita, a ordem não muda o
  resultado; puxar antes evita subir algo que já perdeu.
- **Aplicar o pull:** cada registro é validado pelo schema local e gravado só se vencer o local. Quando o
  remoto vence um registro que estava na fila, a pendência sai da fila (a alteração local perdeu). A gravação
  do pull não entra na fila. O cursor é salvo depois de cada página.
- **Push:** envia o estado atual de cada registro da fila. Depois da resposta, a pendência só sai da fila se o
  registro não mudou durante o envio. Um registro inválido fica na fila e o status mostra o erro, sem travar
  os outros.
- **Primeiro sync:** quando o aparelho ainda não conhece o `servidorId` (primeira vez, ou banco recriado), ele
  baixa tudo desde o cursor 0 e põe na fila todos os registros locais feitos pelo usuário (os da biblioteca
  intocados, com `updatedAt` 0, ficam de fora). Assim, aparelho vazio baixa tudo e aparelho com dados sobe tudo
  (S5.4).
- **Gatilhos:** abrir o app, voltar a conexão, o app voltar para a frente (com pelo menos 1 minuto desde o
  último sync), finalizar o treino, salvar a chave e o botão "Sincronizar agora". Sem a chave ou offline,
  não roda. Um sync de cada vez; um pedido durante um sync em andamento roda logo depois dele.
- **Status:**
  - no cabeçalho, ao lado do logo, um ícone de nuvem só quando há chave: sincronizado (check), pendente (seta
    para cima), sincronizando (setas girando) ou erro (aviso, na cor de alerta). Tocar leva a Ajustes;
  - em Ajustes → Sincronização: o texto do estado, "Última sincronização há 5 min", quantas alterações faltam
    enviar e o botão "Sincronizar agora";
  - o ícone sempre tem rótulo acessível e o texto acompanha a cor (ADR-0010).

## Alternativas consideradas

- **Uma tabela por entidade, com colunas por campo:** fiel ao texto da S5.1, mas cada campo novo do modelo
  vira migration e código de conversão no servidor, sem nenhuma consulta que use essas colunas.
- **Uma tabela por entidade com `jsonb`:** nove tabelas iguais, sem ganho sobre a tabela única.
- **Cursor por `updatedAt`:** depende do relógio dos aparelhos; um aparelho atrasado gravaria algo que o pull
  dos outros já tinha passado.
- **Push antes do pull:** funciona, mas sobe registros que o pull mostraria já vencidos.
- **Sync a cada escrita:** mais rápido entre aparelhos, mas acorda o servidor o tempo todo e gasta a franquia
  da Railway (ADR-0003); os gatilhos do ADR-0005 bastam para um usuário.

## Consequências

- Positivas: o servidor não precisa de migration quando o modelo ganha campos; um aparelho novo ou um banco
  recriado se resolve sozinho; o status mostra o que falta subir.
- Negativas / riscos:
  - o servidor não valida relações entre registros (série apontando para sessão inexistente); o app já tolera
    isso com os filtros de `deletedAt`;
  - o primeiro sync depois de um banco recriado reenvia tudo, uma vez;
  - um aparelho com relógio muito adiantado vence edições mais novas de outro (limite aceito no ADR-0005).
