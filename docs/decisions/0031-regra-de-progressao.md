# ADR-0031: Regra de progressão por exercício

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S2.4); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0023, ADR-0024, ADR-0030

## Contexto

A S2.4 pede escolher, por exercício da ficha, a regra que vai sugerir a carga da próxima sessão:

- **progressão dupla**, com faixa de reps e incremento em kg;
- **RPE alvo**;
- **% do 1RM**.

Aqui é só a configuração. O cálculo entra na S4.3.

O modelo já tem `ExercicioPrescrito.regraProgressao` (`dupla`, `rpe`, `percentual`, `nenhuma`, ADR-0023). Faltam
os parâmetros e a forma de mostrar a regra.

## Decisão

- **Faixa de reps da progressão dupla:** vem das **séries de trabalho** da prescrição (ex.: 3 × 8–12 → faixa 8–12),
  sem campo repetido.
  - Se as séries têm reps fixas, a tela avisa que a progressão dupla precisa de uma faixa.
  - Séries de aquecimento não contam.
- **Incremento em kg:** campo novo `incrementoKg` no exercício prescrito, que pode ser vazio.
  - Vazio quer dizer "padrão do equipamento":

    | Equipamento           | Incremento padrão |
    | --------------------- | ----------------- |
    | Barra, barra W, smith | 2,5 kg            |
    | Halteres              | 2 kg por lado     |
    | Kettlebell            | 4 kg              |
    | Máquina, polia        | 5 kg              |
    | Outros                | 2,5 kg            |

  - O usuário pode escolher outro valor (de 0,5 em 0,5 kg, até 20 kg) e voltar ao padrão.
  - O valor segue o modo de carga: "kg por lado" em halteres (ADR-0024).
- **RPE alvo:** não tem parâmetro próprio. Usa o RPE alvo das séries e o 1RM estimado; a tela avisa se nenhuma
  série tem RPE alvo.
- **% do 1RM:** não tem parâmetro próprio. Usa a % das séries sobre o 1RM estimado do histórico (Sprint 4); a
  tela avisa se nenhuma série tem %.
- **Nenhuma:** sem sugestão; a carga é escolhida na hora.
- **Onde aparece:**
  - Um card "Progressão" na tela de prescrição, com as 4 opções, a explicação de cada uma e os parâmetros.
  - Uma linha no resumo do topo: "Progressão dupla · +2,5 kg".
- **Banco local versão 3:** preenche `incrementoKg` vazio nos exercícios prescritos que já existem.
- Isto altera o ADR-0023 só no exercício prescrito.

## Alternativas consideradas

- **Faixa de reps também na regra:** daria para a faixa da regra ser diferente da faixa das séries, mas os dois
  números iam se contradizer. A série já diz "8–12".
- **Incremento obrigatório, gravado ao adicionar o exercício:** sempre explícito, mas trocar o equipamento ou
  ajustar o padrão depois não teria efeito; o vazio segue o padrão.
- **1RM informado à mão para a regra de %:** útil para quem começa sem histórico (ex.: programa de força com
  1RM de teste), mas é um dado do exercício, não da ficha. Fica para a Sprint 4, junto do e1RM.

## Consequências

- Positivas:
  - Configurar a progressão é um toque na maior parte dos casos: o padrão do equipamento já serve.
  - Faixa e reps nunca divergem.
- Negativas:
  - Progressão dupla com séries de reps fixas não faz sentido, e o app só avisa, não impede.

## Pendências

- 1RM informado à mão (ou "training max") para a regra de %: decidir na Sprint 4.
