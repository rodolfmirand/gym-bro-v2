# ADR-0016: Biblioteca de ícones — Phosphor (bold + fill) via Iconify no build

- **Status:** Aceita (alterada por ADR-0026 e ADR-0059)
- **Data:** 2026-12-02
- **Decisores:** Claude (delegado pelo usuário)
- **Relacionadas:** ADR-0004, ADR-0005, ADR-0010, ADR-0014

## Contexto

O usuário pediu a escolha da melhor biblioteca de ícones gratuita e open-source, avaliando Lucide, Phosphor, Tabler,
Heroicons, Material Symbols, Remix Icon, Iconoir, Simple Icons, Radix Icons, Ionicons e Iconify.

Critérios, a partir das decisões do app:
1. **Cobertura do domínio:** halter/barra, timer, troféu, fogo (streak/PR), corrida, gráfico, calendário, sync e offline,
   arrastar, vibrar, batimento.
2. **Estado ativo consistente:** a mesma forma em versão contorno e preenchida (aba ativa, série concluída, PR).
3. **Harmonia com o logo:** a silhueta do triceratops é sólida e grossa (ADR-0013, ADR-0014); traço fino destoa.
4. **Legibilidade na academia:** fundo escuro `#111111`, celular a um braço de distância.
5. **Offline e leveza:** nada carregado de CDN em tempo de execução (ADR-0005); só os ícones usados no bundle.
6. **Licença** permissiva e **integração** simples com React + Vite (ADR-0004).

## Avaliação

Medições feitas em 2026-12-02 com os pacotes publicados no npm.

### Cobertura e estilos

| Biblioteca | Versão | Licença | Ícones | Estilos | Lacunas no domínio do app |
|---|---|---|---|---|---|
| **Phosphor** | 2.1 | MIT | 1.512 × 6 pesos (9.072) | thin, light, regular, **bold**, **fill**, duotone — todos os ícones em todos os pesos | anilha |
| Lucide | 1.86 | ISC | 2.491 | só contorno 2 px | nenhuma, mas sem versão preenchida |
| Tabler | 3.55 | MIT | 5.525 contorno / 1.373 preenchidos | contorno e preenchido parcial | timer, gráfico, sync e corrida **sem** versão preenchida |
| Heroicons | 2.2 | MIT | 324 | outline, solid, mini, micro | halter, timer, corrida, offline, arrastar |
| Material Symbols | 0.49 | Apache-2.0 | 7.890 | variável (outlined/rounded/sharp, fill, peso) | nenhuma; estilo Google genérico, fonte variável pesada para offline |
| Remix Icon | 4.9 | Apache-2.0 | 3.229 | line + fill | halter, sync |
| Iconoir | 7.x | MIT | 1.383 | regular + solid | gráfico de linha, batimento, vibrar |
| Ionicons | 8.x | MIT | 515 | outline, filled, sharp | corrida, vibrar; catálogo pequeno |
| Radix Icons | — | MIT | ~300 | grade 15 × 15 | feita para interfaces densas de desktop, não para toque |
| Simple Icons | — | CC0 | logos de marcas | — | não serve para ícones de interface |
| Iconify | — | (de cada coleção) | agrega todas | — | não é um estilo; é um meio de entrega |

### Peso no bundle (30 ícones do app, React 18, minificado + gzip, descontando o React)

| Abordagem | Acréscimo gzip |
|---|---|
| `@phosphor-icons/react` (30 ícones) | **+22,9 KB** — cada componente carrega os 6 pesos |
| `lucide-react` (30 ícones) | +4,9 KB |
| **Phosphor via `unplugin-icons` + `@iconify-json/ph`** (60 variantes: bold e fill de cada) | **+7,7 KB** |

Comparação visual no fundo do app: [`docs/assets/ui/comparacao-icones.png`](../assets/ui/comparacao-icones.png).

## Decisão

- **Coleção: Phosphor Icons (MIT).**
  - Peso **bold** como padrão: combina com o logo sólido e lê melhor no escuro.
  - Peso **fill** para estados ativos, selecionados e concluídos (aba atual, série feita, PR).
  - Os pesos thin, light, regular e duotone **não** são usados.
- **Entrega: Iconify em tempo de build**, com `unplugin-icons` + `@iconify-json/ph` (compiler `jsx`, React).
  - Import por ícone e peso, ex.: `import IconeHalter from '~icons/ph/barbell-bold'`.
  - Só os ícones importados entram no bundle; nada é buscado na internet em tempo de execução (funciona offline).
  - **Não** usar `@phosphor-icons/react`: cerca de 3× mais pesado, porque embute os 6 pesos em cada ícone.
- **Uso central:** todo ícone é importado em um único arquivo (`apps/web/src/ui/icones.ts`) e reexportado com
  nome semântico (ex.: `IconeTreino`, `IconeTreinoAtivo`, `IconeTimer`). Trocar um ícone ou a coleção mexe só nesse arquivo.
- **Tamanhos:** 24 px (navegação e ações), 20 px (dentro de listas), 16 px (mínimo, metadados). A área de toque
  é de no mínimo 48 px, independente do tamanho do ícone. Cor sempre `currentColor`.
- **Lacunas** (ex.: anilha): desenhar um ícone próprio no grid do Phosphor (viewBox 256, traço 24 no bold) e
  servi-lo pelo mesmo `unplugin-icons` como coleção local (`~icons/gymbro/anilha`).
- **Outras coleções do Iconify** só com novo ADR, para manter um estilo único. Se um dia precisar de logos de
  marca (ex.: compartilhar no Instagram, Fase 3), usar `simple-icons` pelo mesmo caminho.

## Alternativas consideradas

- **Lucide:** segunda colocada — maior catálogo em contorno e bundle menor, mas não tem versão preenchida para
  estados ativos, e o traço de 2 px fica leve demais ao lado do logo.
- **Tabler:** catálogo grande, mas a versão preenchida cobre só 1.373 de 5.525 ícones; o estado ativo ficaria inconsistente.
- **Material Symbols:** cobertura enorme, mas visual genérico do Android, e a fonte variável pesa para o cache offline.
- **Heroicons, Ionicons, Iconoir, Remix, Radix:** lacunas no domínio de treino ou foco em desktop.
- **Simple Icons:** só logos de marca.

## Consequências

- Positivas: um estilo único e consistente, com par contorno/preenchido para todos os ícones; bundle pequeno; offline garantido.
- Negativas: depende de um plugin de build (`unplugin-icons`); o catálogo do Phosphor (1.512) é menor que o do
  Lucide ou do Tabler, então ícones muito específicos de academia podem precisar ser desenhados.
