# ADR-0010: Identidade visual e princípios de UX

- **Status:** Aceita
- **Data:** 2026-12-02
- **Decisores:** Usuário (dark mode, estilo, cores preferidas); Claude (paleta, tipografia e princípios de UX;
  delegado em 2026-12-28, com o que já estava em uso no app)
- **Relacionadas:** ADR-0002, ADR-0011

## Contexto

O app é usado durante o treino, com pressa e às vezes com a mão suja. O usuário quer dark mode obrigatório,
estilo minimalista e clean em harmonia com o mascote, e gosta de verde escuro, vermelho e talvez amarelo.

## Decisão

### Base
- Dark mode obrigatório (sem tema claro).
- Estilo minimalista e clean, harmônico com o mascote.
- Alvos de toque grandes e fáceis de apertar; uso com uma mão.

### Paleta (alinhada ao ícone, ver ADR-0014)
| Papel | Cor |
|---|---|
| Fundo | `#111111` |
| Superfície (cards) | `#1D1A12` |
| Superfície alta (pressionado, controles) | `#2A2519` |
| Borda | `#3A3426` |
| Primário (ações, progresso, PR) | amarelo ouro `#FFC21A` |
| Primário pressionado | `#E6AD0F` |
| Texto principal | `#F5F0E6` |
| Texto secundário | `#A89F8C` |
| Alerta (erros) | vermelho `#FF5A4E` |
| Sucesso (dentro da meta) | verde `#5FD38A` |

Os valores ficam nos tokens de `apps/web/src/estilos.css`.

Histórico: a paleta v1 (verde floresta) caiu junto com o mascote v1; a paleta verde-limão `#C6F432`
caiu quando o ícone mudou para amarelo (ADR-0014).

### Tipografia
- Fonte do sistema (no Android, Roboto), sem baixar fonte: zero bytes a mais e funciona offline desde a primeira
  abertura.
- Números com algarismos de largura fixa (`tabular-nums`) em cargas, reps e timers, para não "pularem" ao mudar.

### Princípios de UX
- Concluir uma série com **um toque**, repetindo carga e reps da última vez.
- Steppers de +/− grandes para carga e reps; teclado numérico como alternativa.
- Informação da sessão anterior sempre visível ao registrar ("última vez: 100 kg × 5 @ 8").

## Consequências

- Positivas: identidade consistente entre UI e mascote.
- Negativas: sem tema claro, o uso sob luz forte depende de bom contraste (validar WCAG AA).
