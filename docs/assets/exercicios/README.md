# Imagens dos exercícios

Técnica e regras no [ADR-0073](../../decisions/0073-animacoes-dos-exercicios.md).

- Imagens finais (`1.webp` a `3.webp`, do início ao fim do movimento): exercícios completos em
  `apps/web/src/ui/animacoes/<id do exercício>/`; incompletos aqui, em `<exercício>/`, para não irem para o app.
- `referencias/`: o personagem, enviado junto com a pose para manter o mesmo visual.
- `converter.py`: gera os `.webp` de 640 × 640 e iguala o fundo ao do app. Uso: `python converter.py <pasta> <início> <meio> <fim>`.
- `poses/`: poses guia dos exercícios que ainda não estão completos.

## Texto usado na geração

Enviar a referência e a pose, com este texto (em inglês, com o trecho do exercício no lugar de `<exercise>`):

> `<exercise>` Match the pose image exactly: joint angles, limb positions, body scale, equipment position and place in
> the frame. Character: the same smooth matte grey faceless athletic male mannequin of the reference, same material and
> soft studio light, realistic anatomy, no genitals. Only the muscles named above are solid gold #ffc21a; everything
> else on the body is neutral grey. Equipment dark grey. Plain flat #111111 background, no floor line, no text, no logo.
> Square 1:1.

| Exercício | Referência | Trecho do exercício |
|---|---|---|
| Levantamento terra | `personagem-lado` | Conventional barbell deadlift, strict side view facing right, barbell seen end-on with one full-size round plate, always vertically above the middle of the foot. Arms completely straight, back flat and neutral, feet flat. Gold muscles: gluteus, hamstrings and lower back. |
| Supino reto | `personagem-deitado` | Flat barbell bench press, strict side view, face up on a flat bench, head on the left, feet flat on the ground, barbell seen end-on with one small round plate. No rack. Only the arms and barbell change. Gold muscles: chest only. |
| Puxada frente | `personagem-frente` | Lat pulldown, strict view from behind, sitting on a simple small seat, wide overhand grip on a straight bar with angled ends, single vertical cable. No other machine parts. Gold muscles: latissimus dorsi only. |

Acrescentar a fase: início, meio ou fim do movimento. Depois da primeira imagem aprovada, usá-la como referência das outras
duas.
