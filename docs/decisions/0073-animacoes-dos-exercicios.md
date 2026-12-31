# ADR-0073: Animações dos exercícios com sequência de imagens

- **Status:** Proposta
- **Data:** 2026-12-31
- **Decisores:** Usuário (pedido e ideia da sequência de imagens); Claude (proposta)
- **Relacionadas:** ADR-0009, ADR-0011, ADR-0012, ADR-0014, ADR-0026, ADR-0060, ADR-0062, ADR-0063, ADR-0066

## Contexto

O usuário quer ver a execução dos exercícios com o visual do app, de preferência sem custo. A biblioteca tem 518
exercícios de musculação. O app funciona offline e não tem servidor (ADR-0062).

O maior risco é o movimento errado: geradores de vídeo a partir de texto erram joelho, coluna, amplitude e
equipamento, e quem assiste copia. Por isso a pose não pode ser inventada pela IA.

## Decisão proposta

### Formato
- Três imagens por exercício (início, meio e fim), tocadas em vaivém 1 → 2 → 3 → 2, com pausa maior no início e no fim.
- WebP de 640 × 640, fundo `#111111`, câmera fixa. Transição suave entre as imagens,
  escolhida pelo usuário depois de testar a troca seca no celular.
- **Personagem:** manequim cinza sem rosto, com os músculos principais do exercício em ouro `#ffc21a`, como nos ícones de
  músculo (ADR-0026). O triceratops continua adiado (ADR-0012).

### Como as imagens são feitas
1. Claude desenha as três poses por código, com os ângulos definidos (no agachamento, por exemplo, a barra fica sobre
   o meio do pé nas três).
2. O Antigravity CLI (`agy`), com a assinatura Gemini Pro do usuário, transforma cada pose em ilustração. Ele recebe a
   pose e uma imagem de referência do personagem.
3. A primeira ilustração aprovada do exercício vira referência para as outras duas.
4. Claude confere o alinhamento; o usuário aprova a execução.

O `agy` roda com `--dangerously-skip-permissions`, autorizado pelo usuário, só em pasta temporária fora do projeto e
com o gasto de créditos desligado (`useG1Credits: false`).

### Piloto

| Exercício | O que testa | Situação |
|---|---|---|
| Elevação lateral | o caso fácil: em pé, halteres | aprovada |
| Agachamento livre | profundidade, coluna e barra nas costas | aprovada |
| Levantamento terra | coluna neutra e barra saindo do chão | poses prontas |
| Supino reto | corpo deitado, banco e barra | 1 de 3 imagens |
| Puxada frente | aparelho, cabo e corpo sentado | poses prontas |

O piloto é aprovado se pelo menos 4 dos 5 tiverem a execução correta na avaliação do usuário.

### Armazenamento
- As imagens vão nos arquivos estáticos do Worker, junto do app, sem custo.
- As do piloto entram no pré-carregamento e abrem offline desde a instalação. Se a biblioteca inteira for feita, isso
  é revisto.
- Exercício sem animação continua como hoje.

### No app
- No topo da tela do exercício e, no treino, pelo botão "Ver execução" do card aberto, numa folha sobre o treino.
- Com "reduzir movimento" ligado, as três imagens ficam paradas, lado a lado.
- Na lista de exercícios, um ícone de execução marca os que têm animação.
- Variações não herdam a animação do exercício principal, porque a execução muda.

## Medidas do teste (2026-12-31)

- 7 imagens geradas e nenhuma refeita.
- Tamanho: 5 a 7 KB por imagem, ou 16 a 20 KB por exercício. Biblioteca inteira: cerca de 10 MB.
- **Cota:** a geração de imagens tem um limite próprio, que o `agy usage` não mostra. Ele acabou depois da 7ª imagem, e
  a renovação foi informada para 2027-01-07. Se o limite for esse toda semana, são uns 2 exercícios por semana.

| Etapa | Imagens que faltam | Só com a cota do `agy` | API, a US$ 0,034 por imagem, sem refazer |
|---|---|---|---|
| Piloto | 8 | 2 semanas | US$ 0,27 |
| Musculação da ficha atual (28) | cerca de 84 | cerca de 3 meses | cerca de US$ 2,80 |
| Biblioteca inteira (518) | cerca de 1.550 | mais de 4 anos | cerca de US$ 52 |

O Gemini Pro inclui US$ 10 por mês em créditos da API, mas ativá-los exige forma de pagamento e um depósito inicial,
normalmente de US$ 5.

## Alternativas consideradas

- **Vídeo por IA com movimento copiado (Kling 3.0 Motion Control):** mais realista, mas custaria de US$ 12 a 21 no
  piloto e exigiria gravar cada exercício.
- **Vídeo por IA só com texto:** a IA inventa o movimento.
- **Desenho só por código:** grátis e exato, mas com visual bem mais simples. Fica como plano B.
- **Blender com modelo 3D:** movimento exato, mas com muito trabalho por exercício.
- **Clipes prontos:** sem o visual do app, e a licença pode impedir guardá-los num repositório público.

## Consequências

- Positivas: sem custo, visual próprio, arquivos muito leves e pose controlada.
- Negativas / riscos:
  - são três posições, não um movimento contínuo;
  - a cota semanal limita o ritmo;
  - cada exercício precisa de revisão humana;
  - a primeira imagem com corpo deitado e banco saiu certa; o cabo ainda não foi testado.

## Pendências

- Usuário escolher como gerar as 8 imagens que faltam: esperar a cota, app do Gemini ou API.
- Terminar o piloto antes de aceitar este ADR.
