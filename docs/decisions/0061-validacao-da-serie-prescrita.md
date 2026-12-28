# ADR-0061: Validação da série prescrita

- **Status:** Aceita
- **Data:** 2026-12-28
- **Decisores:** Claude (delegado: o usuário pediu a correção das inconsistências entre ADRs e código)
- **Relacionadas:** ADR-0017, ADR-0023, ADR-0030, ADR-0037, ADR-0050

## Contexto

O ADR-0030 define que a série tem reps fixas ou uma faixa, e um só alvo de carga por vez (carga fixa ou % do 1RM). A
tela de prescrição garante isso, mas o schema `SeriePrescrita` aceitava uma faixa invertida (12 a 8) e os dois alvos
juntos. O schema é o que valida a gravação local, o push e o pull (ADR-0050), então a regra precisa estar nele.

## Decisão

O schema `SeriePrescrita` passa a recusar:

- `repsMin` maior que `repsMax`;
- `cargaKg` e `percentual1RM` preenchidos na mesma série.

O **RPE alvo** continua somável a qualquer alvo de carga. Vale para a ficha e para o plano da sessão, que usam o
mesmo schema.

O schema **não** exige reps iguais no AMRAP: trocar o tipo durante o treino (ADR-0039) mantém a faixa da série, e só o
mínimo é mostrado.

Não há versão nova do banco local: a tela, os modelos e o gerador de aquecimento só criam séries que passam na regra.

## Alternativas consideradas

- **Garantir só na tela:** um caminho novo de escrita (ex.: importar um backup) poderia gravar séries sem sentido.
- **Um campo único de alvo, com tipo e valor:** impede o conflito pela forma dos dados, mas pede migração do banco
  local e dos registros do servidor.

## Consequências

- Positivas: a regra vale em toda escrita, no aparelho e no servidor.
- Negativas / riscos: se existir um registro antigo fora da regra, ele não pode mais ser editado nem sincronizado, e o
  status da sincronização mostra o erro. Não se espera nenhum.
