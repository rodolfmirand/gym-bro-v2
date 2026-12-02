# ADR-0024: Carga total, por lado ou unilateral

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário (pediu a funcionalidade); Claude (proposta: modelo e regras de cálculo, aprovada pelo usuário)
- **Relacionadas:** ADR-0007, ADR-0023

## Contexto

No app que o usuário usa hoje não dá para dizer se o peso registrado é de **um lado** ou o **total** (os dois
lados somados). Isso aparece em halteres, máquinas com carga separada por braço/perna (iso-lateral, leg press
com pinos de cada lado) e em exercícios feitos um lado por vez. Sem essa informação, volume, e1RM e recordes
ficam errados ou incomparáveis.

## Decisão

Um campo `modoCarga` com três valores:

| Valor | Quando usar | Exemplo | Carga do movimento |
|---|---|---|---|
| `total` | os dois lados juntos; o número é o total | barra, máquina com uma pilha de peso | `carga` |
| `por_lado` | os dois lados juntos; o número é de **cada** lado | halteres 2 × 20 kg, máquina iso-lateral | `2 × carga` |
| `unilateral` | **um lado por vez**; reps contadas por lado | remada unilateral, búlgaro, leg press com uma perna | `carga` (do lado que trabalha) |

- **Onde fica:**
  - `Exercicio.modoCargaPadrao`, o padrão do exercício (ex.: halteres → `por_lado`);
  - `ExercicioPrescrito.modoCarga`, o que a ficha define, começando pelo padrão;
  - `SerieExecutada.modoCarga`, o que foi feito de fato. Dá para trocar na hora, porque o mesmo aparelho pode
    ser usado dos dois jeitos.
- **Tela:** o campo de carga mostra a unidade conforme o modo ("kg", "kg por lado", "kg · cada lado") e, em
  `por_lado`, o total entre parênteses.
- **Cálculos (Sprint 4):**
  - Tonelagem: `total` → carga × reps; `por_lado` → 2 × carga × reps; `unilateral` → carga × reps × 2
    (os dois lados foram feitos).
  - Volume semanal: uma série unilateral (os dois lados) conta como uma série.
  - e1RM e recordes: `total` e `por_lado` são comparáveis pela carga do movimento (o total); `unilateral` tem
    e1RM e recordes próprios, porque a força de um lado não é metade da força bilateral.

## Alternativas consideradas

- **Guardar sempre o total:** obriga a fazer conta de cabeça na academia e não resolve o exercício unilateral.
- **Dois campos (`unilateral` e `cargaPorLado`):** permite combinações sem sentido; o enum de três valores cobre
  os casos reais.
- **Lado esquerdo e direito separados em cada série:** útil para assimetria, mas dobra a digitação; fica para
  depois, se fizer falta.

## Consequências

- Positivas: registro igual ao que está escrito no aparelho; cálculos e recordes coerentes.
- Negativas: um campo a mais na série e na ficha; o padrão de cada exercício da biblioteca precisa ser revisado
  no seed (S1.3).
