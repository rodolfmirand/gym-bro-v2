# ADR-0040: Timer de descanso na execução do treino

- **Status:** Aceita
- **Data:** 2026-12-04
- **Decisores:** Claude (proposta, tarefa S3.4); aprovado pelo usuário
- **Relacionadas:** ADR-0005, ADR-0008, ADR-0010, ADR-0036, ADR-0038

## Contexto

O ADR-0008 definiu o timer de descanso:

- ele começa sozinho ao concluir a série, com o tempo do exercício;
- é calculado pelo horário de término;
- a tela fica acesa (Wake Lock);
- no fim há vibração, som e notificação local;
- a Web Push do servidor fica para a Sprint 6.

A S3.4 pede ainda ajustar o tempo em ±15 s e pular o descanso. **Pronto quando:** o timer termina no horário
certo mesmo depois de trocar de app e voltar.

Faltam decidir os detalhes de comportamento e de tela: superset, aquecimento, desfazer, onde o timer aparece, como
pedir a permissão de notificação e o que acontece quando o descanso acaba.

## Decisão

### Quando começa

- Ao **concluir uma série nova**, o timer começa com o descanso do exercício no treino
  (`ExercicioSessao.descansoSegundos`, copiado da ficha). Corrigir uma série já feita não mexe no timer.
- **Superset:** não há descanso entre os exercícios do grupo. O timer só começa quando a rodada fecha, ou seja,
  quando o próximo exercício (ADR-0038) não é outro do mesmo grupo. O tempo é o do exercício que fechou a rodada.
- **Aquecimento:** o descanso é de 60 s, ou o do exercício se for menor.
- **Última série do treino:** sem série pendente no treino, o timer não começa.
- Uma série concluída durante um descanso **substitui** o timer: o novo começa do zero.
- **Desfazer** a série que começou o timer cancela o timer.
- Descanso de 0 s no exercício: o timer não começa.

### Estado

- O timer guarda só o **horário de término** e a duração planejada, no banco local, na tabela `meta`, que não
  sincroniza. O tempo que falta é sempre `término − agora`, então fechar o app, trocar de app ou bloquear a tela
  não atrasa a conta.
- O timer é do aparelho, não do treino: não vai para o servidor nem para outros aparelhos.

### Onde aparece

- Uma **barra de descanso** fixa logo acima da barra de navegação. Ela aparece em todas as telas enquanto houver
  um descanso, para dar para olhar outra aba durante o intervalo. A barra mostra:
  - "Descanso" e o tempo que falta em `m:ss`, grande e com algarismos de largura fixa (ADR-0010);
  - uma barra de progresso fina;
  - os botões **"−15 s"**, **"+15 s"** e **"Pular"**. Tirar 15 s de quem tem menos que isso encerra o descanso
    sem alarme.
- Ajustar o tempo vale só para este descanso. A ficha e o plano do treino não mudam.

### Quando acaba

- **App aberto e visível:** vibração curta em três pulsos e um bipe gerado na hora (Web Audio, sem arquivo de
  som, funciona offline).
- **App em segundo plano:** notificação local "Descanso acabou", se a permissão foi dada. Tocar nela abre o
  treino. A entrega depende de o navegador deixar o app rodar em segundo plano (ADR-0008). A Web Push da Sprint 6
  cobre o caso de a entrega não acontecer.
- Depois do fim, a barra mostra **"Bora!"** e o tempo passado desde o fim ("+0:12"), até a próxima série
  concluída ou até tocar em "Fechar".
- Se o app volta ao primeiro plano depois do fim, a barra mostra o tempo passado, sem tocar o alarme atrasado.

### Permissão de notificação

- O app não pede a permissão ao abrir. No primeiro descanso, se ela ainda não foi decidida, a barra mostra
  **"Avisar com notificação?"** com o botão "Ativar", que pede a permissão ao navegador. Se o usuário recusar, o
  convite não volta e o timer segue com som e vibração.

### Tela acesa

- Enquanto houver um treino em andamento e o app estiver visível, o app pede o **Screen Wake Lock**. O navegador
  solta o bloqueio quando o app sai da tela, e o app pede de novo ao voltar. Sem suporte à API, o treino funciona
  normalmente, só sem a tela acesa.

## Alternativas consideradas

- **Timer só na tela do treino:** mais simples, mas o descanso some ao olhar outra aba, que é justamente o que
  se faz no intervalo.
- **Guardar o timer na sessão (sincronizado):** o timer só faz sentido no aparelho em uso, e cada ajuste de ±15 s
  viraria uma escrita na fila de sync.
- **Descanso também entre os exercícios do superset:** contraria a ideia do superset, que é alternar sem pausa.
- **Pedir a permissão de notificação ao começar o treino:** pede antes de o usuário entender para que serve, e
  o navegador tende a bloquear pedidos assim.
- **Arquivo de som:** precisaria entrar no cache do PWA; o bipe gerado na hora é menor e funciona igual offline.

## Consequências

- Positivas:
  - O descanso começa sozinho, sem toque a mais, e fica certo mesmo com o app fechado e reaberto.
  - O superset alterna sem pausa, e o descanso vem no fim da rodada.
- Negativas:
  - Sem a Web Push, com o app em segundo plano e a tela bloqueada, o aviso pode atrasar até o app voltar
    (ADR-0008).
  - Ainda não há opção para desligar o som ou a vibração. Se fizer falta, entra em Ajustes num ADR próprio.
