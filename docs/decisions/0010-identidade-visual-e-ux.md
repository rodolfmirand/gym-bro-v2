# ADR-0010: Identidade visual e princípios de UX

- **Status:** Proposta
- **Data:** 2026-12-02
- **Decisores:** Usuário (dark mode, estilo, cores preferidas); Claude (proposta: paleta)
- **Relacionadas:** ADR-0002, ADR-0011

## Contexto

O app é usado durante o treino, com pressa e às vezes com a mão suja. O usuário quer dark mode obrigatório,
estilo minimalista e clean em harmonia com o mascote, e gosta de verde escuro, vermelho e talvez amarelo.

## Decisão

### Aceito pelo usuário
- Dark mode obrigatório (sem tema claro).
- Estilo minimalista e clean, harmônico com o mascote.
- Alvos de toque grandes e fáceis de apertar; uso com uma mão.

### Proposta de paleta (alinhada ao mascote v2, ver ADR-0011)
| Papel | Cor |
|---|---|
| Fundo | `#111111` |
| Superfície (cards) | `#1C1C1C` |
| Primário (ações, progresso, PR, XP) | verde-limão `#C6F432` |
| Texto principal | creme `#F3FFCC` |
| Alerta (erros, sarcasmo do mascote) | vermelho `#FF5A4E` |

O verde-limão fica entre o verde e o amarelo de que o usuário gosta; o vermelho entra só como alerta.
A paleta v1 (verde floresta `#1F5C3A`, primário `#3FAE6A`, amarelo `#F2C94C`) foi descartada junto com o mascote v1.

### Princípios de UX propostos
- Concluir uma série com **um toque**, repetindo carga e reps da última vez.
- Steppers de +/− grandes para carga e reps; teclado numérico como alternativa.
- Informação da sessão anterior sempre visível ao registrar ("última vez: 100 kg × 5 @ 8").

## Consequências

- Positivas: identidade consistente entre UI e mascote.
- Negativas: sem tema claro, o uso sob luz forte depende de bom contraste (validar WCAG AA).

## Pendências

- Fundo `#111111` e primário verde-limão `#C6F432` ficaram confirmados pela escolha do ícone (variante A, ADR-0013).
  Falta o usuário confirmar o resto: superfície, texto creme, vermelho de alerta e os princípios de UX.
