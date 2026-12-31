# Sprint 10 — Animações dos exercícios (piloto)

**Objetivo:** descobrir, com cinco exercícios, se três imagens por exercício mostram bem a execução, com o visual do
app e sem custo (ADR-0073).

**Entrega:** cinco exercícios com animação no app e a decisão de expandir ou parar.

**Status:** piloto em andamento (o ADR-0073 continua como proposta até o fim dele)

## Tarefas

- [x] **S10.1 — Técnica e elevação lateral** · `P` · ADR-0073
  - Poses por código, ilustração pelo `agy` e animação em vaivém.
  - **Pronto quando:** o usuário aprovou o personagem e a execução, e escolheu a troca seca ou suave.

- [x] **S10.2 — Agachamento livre** · `P` · ADR-0073
  - **Pronto quando:** o usuário aprovou profundidade, coluna e posição da barra.

- [ ] **S10.3 — Os outros três** · `M` · ADR-0073
  - Levantamento terra, supino reto e puxada frente.
  - Poses prontas e 1 de 9 imagens gerada; a cota de imagens do `agy` acabou e renova em 2027-01-07.
  - **Pronto quando:** o usuário avaliou a execução dos três.

- [ ] **S10.4 — Animação no app** · `M` · ADR-0073
  - No topo do detalhe do exercício e a partir do treino; com "reduzir movimento" ligado, mostrar as três imagens
    paradas.
  - **Pronto quando:** a animação abre no celular, inclusive offline.

- [ ] **S10.5 — Decidir a expansão** · `P` · ADR-0073
  - Comparar qualidade, imagens refeitas e cota gasta; se seguir, começar pelos exercícios da ficha atual.
  - **Pronto quando:** o ADR-0073 está aceito, substituído ou rejeitado.

## Imagens

Em [`docs/assets/exercicios/`](../assets/exercicios/): referências do personagem, poses guia,
texto usado na geração e imagens de exercícios incompletos. As completas ficam em `apps/web/src/ui/animacoes/`.
