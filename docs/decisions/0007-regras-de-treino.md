# ADR-0007: Regras de negócio do treino

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário (requisitos); Claude (delegado: RPE/RIR, e1RM, volume)
- **Relacionadas:** ADR-0009

## Contexto

Perfil híbrido (hipertrofia + força). O usuário definiu os requisitos de alto nível e delegou as fórmulas.

## Decisão

### Programas e fichas
- Montar fichas do zero **e** partir de modelos sugeridos (programas conhecidos).
- Periodização com mesociclos/semanas/sessões.
- **Prescrição configurável** por exercício: carga fixa, faixa de reps, RPE/RIR alvo ou % do 1RM.
- **Tipos de série configuráveis**: aquecimento, top set, back-off, AMRAP, drop set, rest-pause, myo-reps,
  cluster, superset/biset. Aquecimento nunca conta para volume, e1RM ou PR.

### Exercícios
- Biblioteca pré-cadastrada, com **variações** ligadas ao exercício principal
  (ex.: supino pausado → supino reto), cada uma com grupos musculares primários e secundários.

### Unidades e equipamento
- Só kg. Barra de 20 kg padrão, configurável. Lista de anilhas disponíveis configurável,
  usada pela calculadora de anilhas e para arredondar sugestões.

### RPE / RIR
- Registro em RPE de 6 a 10, com meio ponto. O app mostra o RIR equivalente (RIR = 10 − RPE).
- Registra o RPE alvo e o realizado.

### 1RM estimado (e1RM)
- Série com RPE: tabela RPE de Tuchscherer (reps × RPE → % do 1RM).
- Série sem RPE: fórmula de Epley, `carga × (1 + reps / 30)`.
- Só séries de trabalho com até 10 reps entram no cálculo.

### Volume semanal
- Conta séries de trabalho (sem aquecimento) por grupo muscular.
- Músculo primário conta 1 série; secundário conta 0,5.
- Tonelagem (carga × reps) por exercício e por sessão.
- Metas de séries semanais por grupo muscular configuráveis.

### Progressão
- O app **sugere a carga da próxima sessão**, com uma regra por exercício:
  progressão dupla (sobe reps na faixa, depois carga), RPE alvo (ajusta pela e1RM) ou % do 1RM.
- Sugestões são arredondadas para as anilhas disponíveis.

### Deload
- Deload programado (a cada N semanas do mesociclo) e sugerido por fadiga: e1RM caindo em 2 sessões seguidas
  ou RPE realizado acima do alvo repetidamente.

### Recordes (PRs)
- Tipos: 1RM real, e1RM, recorde de reps por carga, volume da sessão por exercício.

### Powerlifting
- DOTS/GL e planejamento de tentativas de meet: desejados (ver fase em ADR-0009).

## Alternativas consideradas

- **Só RPE ou só RIR:** RPE com meio ponto é o padrão no powerlifting; mostrar o RIR ajuda na hipertrofia.
- **Brzycki para e1RM:** menos preciso que a tabela RPE quando o RPE é informado.
- **Volume só por séries diretas:** subestima músculos trabalhados em compostos.

## Consequências

- Positivas: cálculos coerentes entre gráficos, PRs e sugestões.
- Negativas: a qualidade da sugestão depende do usuário registrar o RPE.
