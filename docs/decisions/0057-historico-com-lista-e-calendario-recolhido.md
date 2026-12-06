# ADR-0057: Histórico com a lista dos últimos treinos e o calendário recolhido

- **Status:** Aceita
- **Data:** 2026-12-06
- **Decisores:** Usuário (pedido); Claude (proposta do formato, tarefa S6.7); aprovado pelo usuário
- **Relacionadas:** ADR-0047, ADR-0056

## Contexto

Na aba Histórico (ADR-0047), o calendário do mês ocupa o topo da tela e a lista mostra só os treinos daquele mês.
O usuário quer ver de cara os últimos treinos, do mais recente ao mais antigo, e não quer o calendário em
destaque: ele deve abrir por um botão.

## Decisão

1. **Abrir a aba mostra a lista dos últimos treinos**, de todos os meses, do mais recente ao mais antigo, agrupada
   por mês ("Dezembro de 2026"). Entram os mesmos itens de antes: finalizados, pulados e o em andamento.
   - Cada linha (no estilo do ADR-0056): à esquerda o dia da semana e o dia do mês; ao lado o nome do treino, os
     selos ("Deload", "Pulado", "Em andamento") e, abaixo, o programa e os números (duração · séries · tonelagem).
   - A lista carrega 30 treinos e, no fim, o botão **"Mostrar mais"** traz mais 30.
2. **Calendário recolhido.** Um botão de calendário no topo da aba abre e fecha o calendário. Aberto, ele funciona
   como no ADR-0047 (setas de mês, marcas, legenda, resumo do mês e tocar num dia filtra) e a lista passa a mostrar
   os treinos do mês escolhido. Fechar volta aos últimos treinos.
3. O estado do calendário (aberto, mês e dia) fica no endereço, para o voltar do detalhe cair no mesmo lugar.

No ADR-0047, o calendário deixa de ser o topo fixo da aba e a lista deixa de ser só do mês; o detalhe da sessão
(`/historico/:id`) não muda.

## Alternativas consideradas

- **Calendário menor, sempre visível:** continua ocupando o topo, que é o que o usuário quer evitar.
- **Lista sem limite:** com anos de treino, montar centenas de itens de uma vez deixa a aba lenta.

## Consequências

- Positivas: o que mais se consulta (o último treino) fica no topo; o calendário continua a um toque.
- Negativas / riscos: o resumo do mês ("12 treinos · 2 pulados") só aparece com o calendário aberto.
