# ADR-0011: Mascote GymBro e gamificação

- **Status:** Proposta
- **Data:** 2026-12-02
- **Decisores:** Usuário (conceito, personalidade, regras de presença); Claude (proposta: visual e gamificação)
- **Relacionadas:** ADR-0009, ADR-0010

## Contexto

O mascote dá personalidade ao app e o torna mais didático: dicas de execução, alertas de recordes,
feedback de descanso.

## Decisão

### Aceito pelo usuário
- **Espécie:** triceratops. **Nome:** GymBro.
- **Personalidade:** parceiro de treino zoeiro, meio nerd, combinando com o "bro" do nome.
- **Tom de voz:** PT-BR informal, com gíria de academia; sarcasmo quando o usuário pula treino.
- **Presença:** só em momentos-chave, com nível de intensidade configurável e opção de desligar.
- **Papéis:** dicas de execução, explicação de conceitos (ex.: o que é RPE), alertas de volume, comemoração de PR,
  aviso de fim de descanso, lembrete de deload.
- **Falas fixas** por contexto, sem IA (funciona offline, sem custo).
- **Até 3 estados** visuais por enquanto.
- **Animações leves.**
- **Gamificação** desejada.

### Proposta visual (conceito v1, em revisão)
Arquivo: [`docs/assets/mascote/gymbro-conceito-v1.svg`](../assets/mascote/gymbro-conceito-v1.svg)

- Corpo verde (`#4CAF6E`), com a **gola em formato de anilha** (verde floresta `#1F5C3A`).
- Chifres amarelo creme (`#F2D27A`), faixa vermelha na testa (`#D94A3A`), óculos redondos de nerd.
- Estilo chibi frontal (cabeça grande, corpo pequeno), em SVG, animado com CSS/Motion.
- **Estados:** "De boa" (dicas e descanso), "Hype" (PR e subida de nível), "Julgando você" (pulou treino ou estourou o descanso).

### Proposta de gamificação
- XP por série concluída e por PR.
- Sequência (streak) contada pelos **dias planejados** (seg–sáb), então o descanso não quebra o streak.
- Níveis destravam acessórios no mascote (munhequeira, cinturão, joelheira).

## Alternativas consideradas

- **Rive (animação com máquina de estados):** mais rica, mas exige o editor do Rive; SVG + CSS/Motion pode ser
  gerado e versionado como código.
- **Falas geradas por IA:** descartadas pelo usuário (custo e dependência de internet).

## Pendências

- **O usuário quer fazer alterações no mascote.** Atualizar este ADR (ainda `Proposta`) e gerar o conceito v2.
