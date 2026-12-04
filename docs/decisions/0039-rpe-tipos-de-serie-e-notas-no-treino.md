# ADR-0039: RPE, tipos de série e notas no treino

- **Status:** Aceita (alterada por ADR-0043)
- **Data:** 2026-12-04
- **Decisores:** Claude (proposta, tarefa S3.3); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0030, ADR-0037, ADR-0038

## Contexto

A S3.3 completa o registro de cada série na tela de execução (ADR-0038). Ela pede:

- o RPE de 6 a 10, com meio ponto, mostrando o RIR equivalente, e o RPE alvo ao lado do realizado (ADR-0007);
- o tipo de série visível, com o aquecimento marcado à parte;
- notas por série e por sessão;
- **pronto quando:** o RPE e o tipo ficam salvos em cada série.

O modelo já guarda `rpe`, `rpeAlvo` e `tipo` em `SerieExecutada`, e `notas` em `Sessao` e `ExercicioSessao`.
Falta a nota da série. A regra do ADR-0038 continua: registrar como planejado é um toque só.

## Decisão

### RPE

- O painel da série ganha um terceiro **stepper**, "RPE", abaixo de carga e reps, de 0,5 em 0,5, de 6 a 10.
- O RPE começa **vazio** ("—") em toda série. Concluir sem mexer nele grava `rpe: null`. Assim o toque único
  continua valendo e o app não inventa um esforço que o usuário não informou.
- Com o RPE vazio, tocar em "+" ou "−" começa no **RPE alvo** da série, ou em 8 se ela não tem alvo. Descer
  abaixo de 6 volta a "—".
- Embaixo do número fica o detalhe: "RIR 2 · alvo 8" (ou só "RIR 2" sem alvo, ou só "alvo 8" com o RPE vazio).
- Tocar no número abre o teclado numérico, como em carga e reps. O valor é arredondado para o meio ponto mais
  próximo.
- Na linha da série:
  - o alvo da ficha já aparece ("8–12 @ 8");
  - a série feita mostra o realizado: "100 × 5 @ 8,5".
- A "Última vez" mostra o RPE quando foi registrado: "100 × 5 @ 8 · 100 × 5 @ 9".

### Tipo de série e aquecimento

- **Numeração:** só as séries que não são de aquecimento são numeradas (1, 2, 3…). O aquecimento aparece como
  "Aquec.", em ouro, e os outros tipos especiais com o nome ("Top set", "Drop set" etc.), como hoje.
- **Aquecimento à parte:**
  - as linhas de aquecimento ficam com o texto menor e mais apagado que as de trabalho;
  - o progresso do card conta só as séries de trabalho ("2 de 3 séries"). Com aquecimento planejado, aparece
    também "aquec. 1 de 2";
  - o botão do painel diz "Concluir aquecimento" numa série de aquecimento e "Concluir série N" nas outras.
- **Trocar o tipo na hora:** o painel ganha um botão discreto **"Tipo e nota"**, que abre uma folha com:
  - os 9 tipos de série (ADR-0030), em chips;
  - a nota da série.

  O tipo trocado vale para a série no plano da sessão. Se ela já foi feita, a `SerieExecutada` também muda.
- O tipo é gravado em cada `SerieExecutada`, como já acontece. Aquecimento nunca conta para volume, e1RM ou PR
  (ADR-0007).

### Notas

- **Da série:** campo novo `notas` em `SerieExecutada` (até 500 caracteres), editado na folha "Tipo e nota".
  - Numa série pendente, a nota fica só na tela, como os outros valores alterados (ADR-0038), e é gravada ao
    concluir. Numa série feita, é gravada ao tocar em "Salvar" na folha.
  - A linha da série feita mostra um ícone de nota quando ela tem uma.
- **Do exercício:** `ExercicioSessao.notas` já vem da ficha (ADR-0037). Ela aparece no card aberto, abaixo da
  "Última vez", e pode ser editada pelo menu ⋮ ("Nota do exercício"). Mexe só no treino.
- **Do treino:** `Sessao.notas`, editada pelo menu do treino ("Nota do treino") e mostrada abaixo da linha de
  contexto quando existe.
- As notas são editadas numa folha com um campo de texto e o botão "Salvar".

### Dados

- `SerieExecutada.notas: string`, até 500 caracteres; `''` quando não há nota.
- Nova versão do banco local (5) preenche `notas: ''` nas séries já gravadas, para todas passarem no esquema.

## Alternativas consideradas

- **RPE em chips (6 a 10, nove valores):** a 375 px cabem só com uns 30 px cada, abaixo do alvo de toque de
  44 px; em duas linhas ou com rolagem lateral fica mais lento de achar o valor.
- **RPE começando no alvo:** economiza um toque, mas o toque único gravaria um esforço que o usuário não
  informou, e isso estragaria a e1RM e o deload por fadiga (ADR-0007).
- **Pedir o RPE numa folha depois de concluir:** seria um toque a mais em toda série, mesmo para quem não usa RPE.
- **Nota da série só depois de concluída:** mais simples, mas às vezes a nota é sobre a preparação ("pegada
  mais aberta") e é escrita antes.

## Consequências

- Positivas:
  - O RPE e o tipo de série ficam registrados em cada série, sem tirar o toque único.
  - O aquecimento fica visualmente separado e não infla o progresso do exercício.
- Negativas:
  - O painel da série fica mais alto, com três steppers. A 375 px, ele ainda cabe na tela com o card aberto.
  - O RPE vazio por padrão depende de o usuário lembrar de registrá-lo para as sugestões por RPE (Sprint 4).
