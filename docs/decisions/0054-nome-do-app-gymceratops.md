# ADR-0054: Nome do app: Gymceratops

- **Status:** Aceita
- **Data:** 2026-12-06
- **Decisores:** Usuário (escolheu o nome); Claude (o que muda e o que fica)
- **Relacionadas:** ADR-0011, ADR-0012, ADR-0013, ADR-0014

## Contexto

O app se chamava GymBro, o nome do mascote (ADR-0011), que foi adiado (ADR-0012). A identidade ficou no ícone do
triceratops (ADR-0013, ADR-0014). O usuário quis um nome que misturasse o triceratops com academia e escolheu
**Gymceratops**.

## Decisão

- O nome do app passa a ser **Gymceratops**, escrito assim (só o G maiúsculo).
- Muda onde o usuário vê o nome:
  - o nome e o nome curto do app instalado (manifest do PWA);
  - o título da aba do navegador;
  - o texto alternativo do logo e o título dos SVGs do ícone;
  - a descrição dos modelos de programa ("Modelo do Gymceratops: …");
  - o título do README.
- **Fica como está**, para não perder dados nem quebrar o deploy:
  - o nome do banco local (`gymbro`) e as chaves do `localStorage` (`gymbro:…`): trocar apagaria os dados do
    aparelho;
  - nomes internos de código (`BancoGymBro`, `window.gymbro`), os pacotes `@gymbro/*` e a variável
    `GYMBRO_API_KEY`;
  - o projeto e o serviço `gymbro` na Railway, a URL publicada e o repositório `gym-bro-v2`;
  - o nome do mascote adiado (ADR-0011).

## Alternativas consideradas

- **Trocar também os nomes internos:** consistente, mas exigiria migrar o banco local de cada aparelho e
  recriar variáveis e serviço na Railway, sem nada visível para o usuário.
- **Outros nomes sugeridos (Trike, Trilift, Liftops, Tricerack):** o usuário preferiu Gymceratops.

## Consequências

- Positivas: o nome combina com o ícone do triceratops.
- Negativas:
  - o nome antigo continua no código, nos pacotes e na URL;
  - no celular com o app já instalado, o nome do ícone só muda quando o navegador atualiza o manifest (pode levar
    alguns dias, ou reinstalar o app);
  - programas já criados a partir de um modelo mantêm a descrição antiga, que foi copiada na criação.
