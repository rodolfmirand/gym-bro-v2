# ADR-0002: Escopo e público do produto

- **Status:** Aceita (alterada por ADR-0055 e ADR-0062)
- **Data:** 2026-12-02
- **Decisores:** Usuário
- **Relacionadas:** ADR-0003, ADR-0009, ADR-0010

## Contexto

O usuário quer um app próprio de treino. Hoje usa o Lyfta e não sente falta de nada; a motivação é ter o seu
próprio app. Perfil híbrido (hipertrofia + força), não compete. Treina de segunda a sábado, alternando
hipertrofia e força, e corre periodicamente. A v1 do projeto foi descartada; tudo é feito do zero.

## Decisão

- **Público:** inicialmente só o usuário (single-user). Talvez abrir ao público no futuro, sem compromisso.
- **Plataforma:** PWA instalável. Celular Android é o alvo principal; a UI é **mobile-only** por enquanto.
  Os dados devem estar disponíveis em mais de um dispositivo (celular e navegador).
- **Idioma e unidades:** só PT-BR, só kg.
- **Prioridades, em ordem:** 1) custo baixo, 2) qualidade visual e mascote, 3) robustez offline,
  4) profundidade analítica, 5) velocidade de entrega.
- **Forma de trabalho:** Claude gera todo o código; o usuário revisa e testa. Velocidade antes de testes e CI formais.
- **Sem prazo definido.**

## Alternativas consideradas

- **Multiusuário desde o início:** adicionaria login, permissões e isolamento de dados sem necessidade atual.

## Consequências

- Positivas: arquitetura simples, sem autenticação complexa nem multi-tenant.
- Negativas: abrir ao público no futuro exigirá login e isolamento por usuário (ver ADR-0006).
