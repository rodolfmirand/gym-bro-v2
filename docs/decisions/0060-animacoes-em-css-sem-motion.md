# ADR-0060: Animações em CSS, sem a biblioteca Motion

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Claude (delegado: o usuário pediu a correção das inconsistências entre ADRs e código)
- **Relacionadas:** ADR-0004, ADR-0010, ADR-0012

## Contexto

O ADR-0004 escolheu a biblioteca Motion para animações, mas ela nunca foi instalada. As animações do app são poucas
(abrir a folha inferior, transições de cor) e foram feitas em CSS. O mascote, que pediria animações mais ricas, está
adiado (ADR-0012).

## Decisão

- As animações do app são feitas em **CSS** (`@keyframes` em `estilos.css` e as transições do Tailwind).
- A Motion **sai da stack**. O resto do ADR-0004 continua valendo.
- Animação de movimento respeita `prefers-reduced-motion`.
- Se o mascote voltar e pedir animações que o CSS não resolve, a biblioteca é decidida num ADR novo.

## Alternativas consideradas

- **Instalar a Motion agora:** aumenta o bundle sem nenhum uso.
- **Deixar o ADR-0004 como está:** a fonte da verdade continuaria citando uma dependência que não existe.

## Consequências

- Positivas: nenhuma dependência a mais; a stack registrada é a que está no código.
- Negativas / riscos: gestos e animações de saída mais elaborados dão mais trabalho em CSS.
