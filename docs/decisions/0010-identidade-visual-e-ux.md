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

### Proposta de paleta
| Papel | Cor |
|---|---|
| Fundo | `#0F1411` |
| Verde floresta (superfícies de marca, gola do mascote) | `#1F5C3A` |
| Primário (ações, progresso) | `#3FAE6A` |
| PR e XP (destaques, conquistas) | `#F2C94C` |
| Alerta (erros, sarcasmo do mascote) | `#E5484D` |

### Princípios de UX propostos
- Concluir uma série com **um toque**, repetindo carga e reps da última vez.
- Steppers de +/− grandes para carga e reps; teclado numérico como alternativa.
- Informação da sessão anterior sempre visível ao registrar ("última vez: 100 kg × 5 @ 8").

## Consequências

- Positivas: identidade consistente entre UI e mascote.
- Negativas: sem tema claro, o uso sob luz forte depende de bom contraste (validar WCAG AA).

## Pendências

- O usuário quer alterar o mascote; a paleta pode mudar junto.
