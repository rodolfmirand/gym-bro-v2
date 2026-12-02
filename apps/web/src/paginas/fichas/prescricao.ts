// Textos da prescrição na ficha (S2.2). A forma completa, com tipos de série e cargas, chega na S2.3.
import type { ExercicioPrescrito } from '@gymbro/shared'

/** "2 min", "1 min 30 s", "45 s". */
export function formatarDescanso(segundos: number): string {
  const min = Math.floor(segundos / 60)
  const s = segundos % 60
  if (min === 0) return `${s} s`
  return s === 0 ? `${min} min` : `${min} min ${s} s`
}

/** "3 × 8–12 · descanso 2 min"; com séries diferentes entre si, "4 séries · descanso 2 min". */
export function resumoPrescricao(p: ExercicioPrescrito): string {
  const [primeira] = p.series
  const iguais =
    primeira !== undefined &&
    p.series.every((s) => s.repsMin === primeira.repsMin && s.repsMax === primeira.repsMax)
  const series = !primeira
    ? 'sem séries'
    : iguais
      ? `${p.series.length} × ${primeira.repsMin}${primeira.repsMax > primeira.repsMin ? `–${primeira.repsMax}` : ''}`
      : `${p.series.length} séries`
  return `${series} · descanso ${formatarDescanso(p.descansoSegundos)}`
}
