# ADR-0058: Um só programa ativo depois de sincronizar

- **Status:** Aceita (alterada por ADR-0062)
- **Data:** 2026-12-06
- **Decisores:** Claude (delegado: o usuário pediu a correção do bug)
- **Relacionadas:** ADR-0023, ADR-0035, ADR-0042, ADR-0050

## Contexto

A regra é ter só um programa ativo por vez (ADR-0023, ADR-0035). Ativar um programa desativa o que estava ativo, mas
só os que o aparelho conhece. Com a sincronização por registro e "a última escrita vence" (ADR-0050), dois aparelhos
que ativam programas diferentes antes de sincronizar sobem os dois como ativos, e nenhuma escrita desfaz isso. O
usuário viu dois "Powerbuilding · Segunda a sábado" marcados como "Ativo" na aba Fichas: o modelo foi usado no
celular e no computador, e cada aparelho ativou a sua cópia.

## Decisão

1. **A ativação mais recente vence.** Se houver mais de um programa ativo, fica ativo o de maior `ativadoEm`. Empate
   (ou `ativadoEm` vazio): o de maior `updatedAt`, depois o de maior `id`. A escolha só depende dos dados, então os
   aparelhos chegam ao mesmo resultado.
2. **O app corrige sozinho depois de cada sincronização:** entre o pull e o push, desativa os perdedores com uma
   escrita normal, que sobe no mesmo sync. Não há aviso nem pergunta: a troca é reversível (ADR-0035) e o programa
   perdedor continua na lista, com a estrutura intacta.
3. **As leituras seguem a mesma regra:** o programa ativo da aba Treinar e o selo "Ativo" da aba Fichas usam a mesma
   escolha, para não mostrar dois ativos no intervalo antes da correção.

A cópia duplicada do programa não é apagada: o usuário decide se exclui.

## Alternativas consideradas

- **Guardar o programa ativo nas configurações (um campo só):** resolve na origem, mas muda o modelo de dados, o
  esquema do servidor e a migração do banco local, para um caso raro.
- **Perguntar ao usuário qual manter:** mais uma tela para um conflito que tem resposta óbvia (a última ativação).
- **Desativar os dois:** o usuário perderia o treino do dia sem ter pedido.

## Consequências

- Positivas: a regra de um só ativo volta a valer em todos os aparelhos, inclusive para os dados que já estão
  duplicados (a correção roda no próximo sync).
- Negativas / riscos: a ativação feita num aparelho pode ser desfeita por uma ativação mais recente em outro, sem
  aviso. É o comportamento esperado de "a última escrita vence", agora aplicado à regra e não só ao registro.
