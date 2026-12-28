# ADR-0009: Escopo do MVP e roadmap

- **Status:** Aceita (alterada por ADR-0012, ADR-0053, ADR-0055, ADR-0062, ADR-0064 e ADR-0068)
- **Data:** 2026-12-02
- **Decisores:** Usuário (itens do MVP); Claude (proposta: divisão das fases 2 e 3)
- **Relacionadas:** ADR-0002, ADR-0007, ADR-0008, ADR-0011

## Contexto

O usuário classificou as funcionalidades em MVP e "depois". Montar ficha de treino é a funcionalidade essencial.

## Decisão

### Fase 1 — MVP
- Montar ficha de treino (do zero ou a partir de modelos) — **essencial**.
- Biblioteca de exercícios com variações.
- Execução do treino com tipos de série configuráveis.
- Timer de descanso automático por exercício, com notificação (ADR-0008).
- Gerador de aquecimento e calculadora de anilhas.
- Histórico e calendário de sessões.
- Gráficos de progressão (e1RM, volume, tonelagem).
- Templates e duplicar a semana anterior.
- Sugestão de progressão de carga.
- Mascote com os 3 estados (ADR-0011).
- Sync entre dispositivos e instalação como PWA.

### Fase 2
- Deload automático, gamificação completa, PRs avançados.
- Powerlifting: DOTS/GL e planejamento de tentativas (exige registrar o peso corporal).
- Corridas: distância, tempo e pace.

### Fase 3 — Futuro
- Importar/exportar dados (CSV/JSON).
- Vídeos/GIFs de execução.
- Wearables (Health Connect).
- Compartilhar treino/PR.
- Peso corporal, medidas, fotos, sono, notas de lesão.
- Versão desktop e login multiusuário.

## Consequências

- Positivas: MVP focado no uso diário na academia.
- Negativas: corridas e powerlifting ficam para depois do MVP.

## Pendências

- O usuário mencionou que corre; confirmar se corridas ficam mesmo na Fase 2.
