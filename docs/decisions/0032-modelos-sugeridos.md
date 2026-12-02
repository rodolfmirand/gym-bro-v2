# ADR-0032: Modelos de programa sugeridos

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Claude (proposta, tarefa S2.5); aprovado pelo usuário
- **Relacionadas:** ADR-0007, ADR-0009, ADR-0023, ADR-0028, ADR-0030, ADR-0031

## Contexto

A S2.5 pede 3 a 4 modelos prontos:

- hipertrofia (push/pull/legs);
- upper/lower;
- força com base nos três levantamentos;
- powerbuilding de segunda a sábado, alternando hipertrofia e força.

"Usar modelo" deve criar uma cópia que o usuário edita livremente. Faltava decidir:

- o conteúdo de cada modelo;
- onde os modelos ficam;
- como aparecem no app.

## Decisão

### Onde ficam e como se usam

- Os modelos são **dados no código do app** (como a biblioteca de exercícios), não registros do banco. Eles não
  sincronizam nem ocupam espaço, e uma versão nova do app pode melhorá-los.
- Na aba Fichas, uma seção **"Modelos"** lista os 4, com:
  - dias por semana;
  - semanas;
  - uma frase de objetivo.
- Tocar num modelo abre a **prévia**: os dias da semana 1 com os exercícios e o resumo da prescrição (ADR-0030).
- **"Usar modelo"** cria um programa novo, com todas as semanas, dias e exercícios, e abre esse programa.
  - Depois disso, a cópia é um programa comum: dá para editar, apagar ou duplicar sem afetar o modelo.
  - O programa guarda `modeloOrigem = "modelo:<slug>"` (ADR-0023).
  - Usar o mesmo modelo duas vezes cria dois programas.

### Estrutura comum

- **4 semanas, com a 4ª de deload** (ADR-0028). Depois da 4ª, o ciclo recomeça.
- **Hipertrofia** (progressão dupla, ADR-0031):
  - As semanas 1 a 3 são iguais; a progressão vem de subir reps e carga.
  - No deload, o mesmo exercício fica com metade das séries (arredondando para cima).
- **Força** (% do 1RM, ADR-0031), nos levantamentos principais:

  | Semana     | Prescrição  |
  | ---------- | ----------- |
  | 1          | 4 × 5 a 75% |
  | 2          | 4 × 4 a 80% |
  | 3          | 4 × 3 a 85% |
  | 4 (deload) | 3 × 5 a 60% |

  O terra fica com uma série a menos. As cargas em kg saem do 1RM estimado (Sprint 4). Até lá, a % aparece e o
  usuário escolhe a carga.

- **Descanso:**
  - 3 min nos levantamentos de força;
  - 2 min nos compostos de hipertrofia;
  - 60 a 90 s nos isoladores.

### Os 4 modelos

Todos são originais do app, montados com divisões comuns de treino. Não são cópias de programas conhecidos.

1. **Hipertrofia · Push/Pull/Legs:** 6 dias, de segunda a sábado.
   - Push A, Pull A, Legs A, Push B, Pull B, Legs B.
   - De 5 a 6 exercícios por dia, faixas de 6–10 a 12–15 reps.
2. **Hipertrofia · Upper/Lower:** 4 dias (segunda, terça, quinta e sexta).
   - Upper A, Lower A, Upper B, Lower B.
3. **Força · Agachamento, supino e terra:** 3 dias (segunda, quarta e sexta).
   - Um ou dois levantamentos principais em % por dia.
   - Assistência em progressão dupla.
4. **Powerbuilding · Segunda a sábado:** 6 dias.
   - Segunda: força de inferior (agachamento em %).
   - Terça: hipertrofia de superior.
   - Quarta: força de superior (supino em %).
   - Quinta: hipertrofia de inferior.
   - Sexta: força (terra em %).
   - Sábado: hipertrofia de ombros e braços.

A lista exata de exercícios fica no código (`apps/web/src/dados/modelos.ts`), só com exercícios da biblioteca.

## Alternativas consideradas

- **Modelos como registros no banco (semente, como a biblioteca):** ocupariam o banco e a fila de sync sem
  necessidade, já que o modelo só é lido para gerar a cópia.
- **Reproduzir programas conhecidos com nome:** o usuário reconheceria os nomes, mas isso traz o problema de
  fidelidade e de direitos sobre o nome. Divisões genéricas cobrem o pedido da sprint.
- **Uma semana só, sem deload:** mais simples, mas não usaria as semanas e o deload da S2.1 e deixaria o modelo
  de força sem ondulação de carga.

## Consequências

- Positivas:
  - Quem começa tem uma ficha completa em um toque, já com prescrição, progressão e deload.
  - Os 4 modelos cobrem os perfis do usuário (hipertrofia, força e híbrido).
- Negativas:
  - Os modelos de força dependem do 1RM estimado (Sprint 4) para mostrar as cargas em kg.
  - Mudar um modelo numa versão nova do app não altera as cópias já criadas.
