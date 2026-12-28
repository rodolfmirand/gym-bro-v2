# ADR-0052: Web Push no fim do descanso

- **Status:** Substituída por ADR-0062
- **Data:** 2026-12-06
- **Decisores:** Claude (proposta, tarefa S6.1); aprovado pelo usuário
- **Relacionadas:** ADR-0003, ADR-0006, ADR-0008, ADR-0018, ADR-0020, ADR-0040, ADR-0050

## Contexto

O ADR-0008 previu um reforço do aviso de fim de descanso: com internet, o servidor manda uma Web Push no horário
de término, que chega mesmo com o app em segundo plano ou com a tela bloqueada, quando o navegador para o
JavaScript da página. Hoje o aviso é só local (ADR-0040): bipe e vibração com o app visível e uma notificação
local em segundo plano, que depende de o navegador deixar a página rodar.

Faltam decidir a biblioteca, as chaves, como o servidor guarda e dispara o agendamento, e como evitar dois avisos.

## Decisão

### Servidor

- Biblioteca **`web-push`** (padrão do Node para o protocolo Web Push com VAPID).
- Chaves VAPID nas variáveis `VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY` da Railway, geradas uma vez e enviadas pela
  CLI sem aparecer na tela. O "subject" do VAPID é o endereço público do app (`RAILWAY_PUBLIC_DOMAIN`), sem e-mail.
  Sem as chaves, as rotas de push respondem 503 e o app segue só com o aviso local.
- Tabela `inscricoes_push` (chave: o `endpoint` da inscrição), com as chaves da inscrição, o horário agendado e a
  URL que a notificação abre. Um agendamento por inscrição: agendar de novo substitui o anterior.
- O disparo é um `setTimeout` no processo da API. Ao subir, a API reagenda o que estiver pendente no banco, para
  um deploy ou reinício no meio do descanso não perder o aviso. Agendamentos mais de 1 minuto atrasados são
  descartados.
- A notificação vai com validade de 60 s e urgência alta. Inscrição que o serviço de push dá como expirada
  (404/410) é apagada.
- Rotas protegidas pela chave do app (ADR-0006): `GET /api/push/chave` (chave pública VAPID),
  `PUT /api/push/inscricao`, `PUT /api/push/agendamento` e `DELETE /api/push/agendamento`.

### App

- A push só existe com a **chave de sincronização** salva e a permissão de notificação dada (o convite
  "Avisar com notificação?" do ADR-0040 continua o mesmo). Ao dar a permissão, e a cada abertura do app, o app
  garante a inscrição no navegador e a registra no servidor.
- Começar o descanso e cada ajuste de ±15 s agendam a push para o novo término; pular, fechar, desfazer a série ou
  descartar o treino cancelam. Offline, o pedido falha em silêncio e vale o aviso local.
- **Um aviso só:** a notificação local e a push usam a mesma etiqueta (`descanso`), então a segunda substitui a
  primeira sem tocar de novo. Com o app visível, o service worker não mostra a push: o bipe e a vibração já
  avisaram.
- Tocar na notificação abre o treino, como hoje.

## Alternativas consideradas

- **Fila em banco com um verificador a cada poucos segundos:** sobrevive a qualquer reinício, mas mantém a API
  acordada e gasta a franquia (ADR-0003). O `setTimeout` com reagendamento na subida cobre o mesmo caso.
- **Serviço de agendamento externo:** um serviço a mais para um aviso de poucos minutos.
- **Só o aviso local:** falha justamente no caso que importa, com a tela bloqueada (ADR-0008).
- **Notification Triggers:** API descontinuada no Chrome (ADR-0008).

## Consequências

- Positivas: com internet, o fim do descanso avisa mesmo com a tela bloqueada; sem internet, nada muda.
- Negativas / riscos:
  - a API precisa estar acordada no término. O pedido de agendamento acorda o servidor, e a Railway só o suspende
    depois de cerca de 10 minutos sem tráfego, então descansos mais longos que isso podem perder a push;
  - a API passa a fazer pedidos para fora (o serviço de push do navegador, como o FCM do Google). No **Limited
    Trial** da Railway a saída para a internet é restrita (ADR-0020); se o envio for bloqueado, a push só passa a
    funcionar no plano Hobby;
  - o teste de ponta a ponta precisa de um navegador real com push (o celular); o painel de testes não recebe push.
