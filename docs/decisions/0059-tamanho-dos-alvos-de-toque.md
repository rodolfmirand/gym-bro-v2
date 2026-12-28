# ADR-0059: Tamanho dos alvos de toque

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Claude (delegado: o usuário pediu a correção das inconsistências entre ADRs e código)
- **Relacionadas:** ADR-0010, ADR-0016, ADR-0056

## Contexto

O ADR-0016 pede área de toque de no mínimo 48 px. A revisão de UX (S6.2) levou os chips e os dias do calendário de
40 para 44 px, e o ADR-0056 já trata 44 px como o tamanho dos alvos. Os dois números convivem no código sem uma regra
que diga quando vale cada um.

## Decisão

- **Mínimo de 44 px** para qualquer alvo de toque.
- **48 px ou mais** nos controles principais: `Botao`, `BotaoIcone`, `CampoNumerico` e `Interruptor`.
- **56 px** nos botões de +/− do `Stepper`, usados com pressa entre as séries.
- Ficam em 44 px os controles secundários ou que aparecem em grupo: chips, dias do calendário, links de texto e
  linhas de série.

Isto altera o ADR-0016 só no tamanho mínimo da área de toque. Os tamanhos dos ícones continuam os mesmos.

## Alternativas consideradas

- **Levar tudo a 48 px:** sete dias do calendário a 48 px pedem 336 px, e com as margens quase não cabem numa tela de
  375 px; as grades de chips ficariam mais altas, sem ganho claro.
- **Baixar tudo para 44 px:** pioraria os controles mais usados durante o treino.

## Consequências

- Positivas: uma regra só, que já corresponde aos componentes base; nenhuma tela muda.
- Negativas / riscos: 44 px fica abaixo dos 48 dp recomendados pelo Material Design para Android.
