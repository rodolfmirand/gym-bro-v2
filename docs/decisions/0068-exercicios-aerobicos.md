# ADR-0068: Exercícios aeróbicos

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Usuário (incluir aeróbicos; plano aprovado); Claude (proposta e modelo de dados)
- **Relacionadas:** ADR-0009, ADR-0023, ADR-0027, ADR-0037, ADR-0042, ADR-0065, ADR-0067

## Contexto

O app só registra carga e reps. O usuário também corre e quer registrar aeróbicos, junto com a musculação ou sozinhos. O
ADR-0009 previa só corridas, na Fase 2; o pedido vale para qualquer aeróbico e vem antes dos outros itens da fase.

## Decisão

- **Aeróbico é um exercício** da biblioteca com uma **modalidade** (corrida, caminhada, esteira, bicicleta ergométrica,
  ciclismo, elíptico, escada, remo, natação, corda, outro) no lugar dos músculos. Exercício de musculação não tem
  modalidade. O tipo não muda depois de criado, e uma variação tem o tipo do principal.
- **Registro à parte:** cada aeróbico feito é um `AerobicoExecutado`, em tabela própria, um por exercício da sessão. As
  séries continuam só com carga e reps, então volume, tonelagem, e1RM, recordes e progressão não mudam.
- **Dados:** só a duração é obrigatória. Opcionais: distância, esforço (1 a 10), FC média e máxima, calorias (copiadas do
  aparelho; o app não estima), intervalos (tiros, tempo forte e leve) e nota. Conforme a modalidade: inclinação
  (esteira), nível (aparelhos) e andares (escada).
- **Ritmo** é calculado, não guardado: min/km a pé, km/h de bicicleta e no elíptico, min/500 m no remo e min/100 m na
  natação.
- **Cronômetro** por exercício, pelo relógio, com pausa. Continua com o app fechado, e a duração pode ser corrigida.
- **Finalizar** aceita um treino só de aeróbico, e o fim do treino considera o último aeróbico (ADR-0042). Com tempo no
  cronômetro e nada concluído, o app avisa antes de finalizar.
- **Duração do treino:** nunca é menor que a soma dos aeróbicos, para o que foi digitado depois de feito.
- Treino livre só de aeróbico aparece com o nome da atividade.
- Entra em etapas: registro no treino, depois ficha, depois progresso e recordes. Até a etapa da ficha, o aeróbico não
  pode ser posto num dia, e "Atualizar a ficha" (ADR-0065) o ignora.

## Alternativas consideradas

- **Campos de aeróbico na série:** menos tabelas, mas todo cálculo de carga precisaria excluir essas séries.
- **Aba ou tela separada de corridas:** não serve para a esteira no fim do treino, o caso mais comum na academia.
- **GPS, relógio e zonas de FC:** o navegador não registra percurso com a tela apagada; ficam para depois.

## Consequências

- Positivas: um treino guarda tudo o que foi feito, e o histórico de musculação não muda.
- Negativas: o banco sobe para a versão 9, e cada tela que lista exercícios trata os dois tipos.
