# Sprint 3 — Execução do treino

**Objetivo:** usar o app de verdade na academia: registrar séries rápido, com timer, aquecimento e anilhas.

**Entrega:** um treino completo registrado no celular, offline, do início ao fim.

**Status:** concluída em 2026-12-04 (iniciar e retomar a sessão, tela de execução com RPE, tipos de série e
notas, timer de descanso, gerador de aquecimento e calculadora de anilhas, finalizar com resumo e treino pulado,
e cronômetro do treino)

## Tarefas

- [x] **S3.1 — Iniciar sessão** · `P` · ADR-0037
  - Começar o treino do dia do programa ativo, outro dia do programa ou um treino livre.
  - Retomar uma sessão interrompida (app fechado no meio do treino).
  - **Pronto quando:** fechar e reabrir o app no meio do treino volta para a mesma sessão.

- [x] **S3.2 — Tela de execução** · `G` · ADR-0010, ADR-0024, ADR-0038
  - Exercícios da sessão com as séries prescritas; "última vez" visível em cada exercício.
  - Concluir série com **um toque**, repetindo carga e reps planejadas ou da última vez.
  - Steppers grandes de carga (kg) e reps; teclado numérico como alternativa.
  - Adicionar, remover e reordenar séries e exercícios durante o treino; trocar por uma variação.
  - Trocar o modo de carga da série na hora (total / por lado / unilateral); campo mostra "kg por lado" e o total (ADR-0024).
  - **Pronto quando:** uma série é registrada com um toque e uma edição de carga leva no máximo dois.

- [x] **S3.3 — RPE, tipos de série e notas** · `M` · ADR-0007, ADR-0039
  - RPE de 6 a 10 com meio ponto, mostrando o RIR equivalente; RPE alvo ao lado do realizado.
  - Tipo de série visível; aquecimento marcado à parte.
  - Notas por série e por sessão.
  - **Pronto quando:** RPE e tipo ficam salvos em cada série.

- [x] **S3.4 — Timer de descanso** · `G` · ADR-0008, ADR-0040
  - Inicia sozinho ao concluir uma série, com o tempo do exercício; ajustar ±15 s e pular.
  - Calculado pelo horário de término; tela acesa (Wake Lock) durante o treino.
  - No fim: vibração, som e notificação local. (A push do servidor fica na Sprint 6.)
  - **Pronto quando:** o timer termina no horário certo mesmo depois de trocar de app e voltar.

- [x] **S3.5 — Aquecimento e anilhas** · `M` · ADR-0007, ADR-0041
  - Gerador de aquecimento: rampa até a carga de trabalho, com séries inseridas como aquecimento.
  - Calculadora de anilhas: quais anilhas por lado, usando a barra e as anilhas de Ajustes.
  - **Pronto quando:** tocar na carga mostra as anilhas por lado; o aquecimento é gerado em um toque.

- [x] **S3.6 — Finalizar sessão** · `M` · ADR-0042
  - Resumo: duração, séries, tonelagem, exercícios.
  - Treino pulado no dia planejado fica registrado como pulado.
  - **Pronto quando:** a sessão finalizada aparece salva e o programa avança para o próximo dia.

- [x] **S3.7 — Cronômetro do treino** · `P` · ADR-0036
  - Ao iniciar a sessão, começa um cronômetro do tempo de treino, calculado pelo horário de início.
  - Aparece no topo da tela de execução e no card do treino em andamento na aba Treinar; para ao finalizar.
  - Só registra o tempo: sem pausa nem alertas. A duração vai para o resumo (S3.6) e o histórico.
  - **Pronto quando:** o cronômetro mostra o tempo certo mesmo depois de fechar e reabrir o app.
