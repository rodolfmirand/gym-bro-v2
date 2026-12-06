# ADR-0055: Versão para PC do editor de fichas

- **Status:** Aceita
- **Data:** 2026-12-06
- **Decisores:** Claude (proposta, tarefa S6.6); aprovado pelo usuário
- **Relacionadas:** ADR-0002, ADR-0009, ADR-0010, ADR-0029, ADR-0050

## Contexto

O usuário quer montar os treinos no computador, porque no celular isso é trabalhoso: a ficha fica em três telas
empilhadas (semana → dia → exercício), e cada prescrição de exercício abre uma página nova. Hoje a UI é
**mobile-only** (ADR-0002) e, numa tela larga, aparece só uma coluna estreita no meio. A versão desktop estava na
Fase 3 (ADR-0009).

Os dados já chegam ao computador pela sincronização (ADR-0050): basta abrir o app no navegador do PC e colar a
chave. Então falta só a interface.

## Decisão

1. **Mesmo app, layout responsivo.** Nada de app ou URL separados. A partir de **1024 px de largura** o app usa
   o layout de PC; abaixo disso, tudo continua exatamente como está no celular.
2. **Casca de PC.** A barra de navegação inferior vira uma **barra lateral** à esquerda, com o logo e as cinco
   abas. O aviso de nova versão e a barra de descanso ficam no canto inferior direito.
3. **Editor de fichas em colunas.** Na página do programa, a semana escolhida aparece com **todos os dias lado a
   lado**, um por coluna, com os exercícios de cada dia e o resumo da prescrição (séries × reps, carga ou % e
   descanso):
   - Clicar num exercício abre a prescrição num **painel lateral à direita**, sem sair da página. O conteúdo
     do painel é o mesmo editor do celular.
   - "Adicionar exercício" abre a busca da biblioteca nesse mesmo painel.
   - **Arrastar** reordena os exercícios dentro de um dia e também os **move para outro dia** da mesma semana.
     A biblioteca de arrastar já está no projeto (dnd-kit).
   - As ações da semana e do dia (copiar, duplicar, remover, deload) continuam as mesmas do celular.
4. **As outras abas** (Treinar, Histórico, Progresso, Ajustes, Exercícios) só ganham a casca de PC, com o
   conteúdo numa coluna centralizada um pouco mais larga. Executar o treino continua sendo coisa do celular.
5. **Tarefa nova S6.6** na Sprint 6, para não esperar a Fase 3.

Ao aceitar: ADR-0002 e ADR-0009 passam a `Aceita (alterada por ADR-0055)`.

## Alternativas consideradas

- **Só alargar a coluna no PC:** fácil, mas não resolve o problema. Continuariam as três telas empilhadas e uma
  página por exercício.
- **App de desktop separado (outra rota ou outro projeto):** duplica telas e regras que hoje são uma coisa só.
- **Redesenhar todas as abas para PC:** muito trabalho para telas que o usuário usa no celular, na academia.
- **Planilha (importar CSV ou colar texto):** rápida para quem já tem a ficha pronta, mas perde a validação e a
  prévia do editor. Pode vir depois, junto com a importação da Fase 3.

## Consequências

- Positivas: montar e ajustar um programa inteiro fica muito mais rápido com mouse, teclado e a semana toda à
  vista. Não há trabalho novo no servidor.
- Negativas / riscos:
  - É mais um layout para manter nas páginas de fichas.
  - Mover um exercício entre dias é uma operação nova nos dados. Ela precisa gerar registros sincronizáveis como
    as outras (ADR-0050).
  - Para editar no PC e treinar no celular, os dois precisam sincronizar. O sync já roda ao abrir o app e ao
    voltar para ele.
