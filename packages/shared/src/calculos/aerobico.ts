// Contas dos aeróbicos (ADR-0068). O ritmo é sempre calculado, nunca guardado.
import type { AerobicoExecutado, UnidadeRitmo } from '../modelo/aerobico'

/** Segundos por trecho, ou km/h em `km_h`; `null` sem distância ou sem tempo. */
export function calcularRitmo(
  {
    duracaoSegundos,
    distanciaMetros,
  }: Pick<AerobicoExecutado, 'duracaoSegundos' | 'distanciaMetros'>,
  unidade: UnidadeRitmo,
): number | null {
  if (!distanciaMetros || duracaoSegundos <= 0) return null
  if (unidade === 'km_h') return distanciaMetros / 1000 / (duracaoSegundos / 3600)
  const trecho = { min_km: 1000, min_500m: 500, min_100m: 100 }[unidade]
  return (duracaoSegundos / distanciaMetros) * trecho
}

/** Tempo e distância somados. */
export function totaisAerobicos(
  lista: Pick<AerobicoExecutado, 'duracaoSegundos' | 'distanciaMetros'>[],
): { duracaoSegundos: number; distanciaMetros: number } {
  return lista.reduce<{ duracaoSegundos: number; distanciaMetros: number }>(
    (t, a) => ({
      duracaoSegundos: t.duracaoSegundos + a.duracaoSegundos,
      distanciaMetros: t.distanciaMetros + (a.distanciaMetros ?? 0),
    }),
    { duracaoSegundos: 0, distanciaMetros: 0 },
  )
}
