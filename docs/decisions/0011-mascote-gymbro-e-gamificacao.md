# ADR-0011: Mascote GymBro e gamificação

- **Status:** Adiada (ver ADR-0012)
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

### Proposta visual (conceito v2, estilo adesivo)
Arquivo: [`docs/assets/mascote/gymbro-conceito-v2.svg`](../assets/mascote/gymbro-conceito-v2.svg)

Referência de **estilo** escolhida pelo usuário: o mascote (uma preguiça) do app 23:59 de um amigo.
Copiamos as regras de estilo, não o personagem:

- **Traço** preto grosso e uniforme (`#111111`), cantos arredondados.
- **Borda branca de adesivo** em volta da silhueta inteira.
- **Paleta curta:** verde-limão neon (`#C6F432`), creme (`#F3FFCC`), branco e preto. Sem degradê nem sombra.
- **Só a cabeça**, frontal, poucas formas (cerca de 20 elementos SVG), legível em 32 px.

Elementos do GymBro:
- Gola verde-limão com espinhos em volta da borda.
- Dois chifres brancos curvos para fora, com listras pretas; chifre pequeno branco no focinho.
- Rosto creme, focinho verde-limão com narinas, óculos redondos de nerd.

**Estados:** "De boa" (dicas e descanso), "Hype" (PR e subida de nível, com brilhos), "Julgando você"
(olhos semicerrados, sobrancelha levantada e sorriso de canto; pulou treino ou estourou o descanso).

Histórico: o conceito v1 ([`gymbro-conceito-v1.svg`](../assets/mascote/gymbro-conceito-v1.svg): corpo inteiro,
gola de anilha, faixa vermelha) foi **rejeitado** pelo usuário em 2026-12-02.

### Proposta de gamificação
- XP por série concluída e por PR.
- Sequência (streak) contada pelos **dias planejados** (seg–sáb), então o descanso não quebra o streak.
- Níveis destravam acessórios no mascote (munhequeira, cinturão, joelheira).

## Alternativas consideradas

- **Rive (animação com máquina de estados):** mais rica, mas exige o editor do Rive; SVG + CSS/Motion pode ser
  gerado e versionado como código.
- **Falas geradas por IA:** descartadas pelo usuário (custo e dependência de internet).

## Pendências

- Em 2026-12-02 o usuário decidiu deixar o mascote de lado e focar no ícone (ADR-0012, ADR-0013).
  O conceito v2 não foi aprovado nem rejeitado; retomar daqui quando o mascote voltar.
