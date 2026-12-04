// Calculadora de anilhas (S3.5, ADR-0041; no shared desde a S4.1, ADR-0044): quais anilhas vão em cada lado da
// barra, com a barra e as anilhas de Ajustes (ADR-0007). Funções puras. As contas são em centésimos de kg, para
// 1,25 + 1,25 dar 2,5 exato.
import type { Anilha } from '../modelo/configuracoes'

const centesimos = (kg: number) => Math.round(kg * 100)

/**
 * Tabela das montagens possíveis de um lado: para cada soma (em centésimos), o menor número de anilhas.
 * Depende só das anilhas, não da carga, então é calculada uma vez e reaproveitada.
 */
export type TabelaAnilhas = {
  /** Uma entrada por anilha disponível de um lado, da mais leve para a mais pesada. */
  pesos: number[]
  /** `minimo[i][s]`: menor número de anilhas, entre as `i` primeiras, que soma `s`; `INFINITO` se não dá. */
  minimo: Int16Array[]
  total: number
}

const INFINITO = 0x7fff

export function tabelaAnilhas(anilhas: Anilha[]): TabelaAnilhas {
  // Cada peso vai até `quantidade ÷ 2` vezes de cada lado (a quantidade é o total, não de pares).
  const pesos = [...anilhas]
    .sort((a, b) => a.pesoKg - b.pesoKg)
    .flatMap((a) =>
      Array.from({ length: Math.floor(a.quantidade / 2) }, () => centesimos(a.pesoKg)),
    )
    .filter((p) => p > 0)
  const total = pesos.reduce((s, p) => s + p, 0)
  const minimo: Int16Array[] = [new Int16Array(total + 1).fill(INFINITO)]
  ;(minimo[0] as Int16Array)[0] = 0
  pesos.forEach((p, i) => {
    const antes = minimo[i] as Int16Array
    const agora = Int16Array.from(antes)
    for (let s = p; s <= total; s++) {
      const usando = (antes[s - p] as number) + 1
      if (usando < (agora[s] as number)) agora[s] = usando
    }
    minimo.push(agora)
  })
  return { pesos, minimo, total }
}

/** Anilhas de um lado que somam `s` centésimos, da mais pesada para a mais leve; `null` se não dá. */
function montarLado(t: TabelaAnilhas, s: number): number[] | null {
  const n = t.pesos.length
  if (s < 0 || s > t.total || (t.minimo[n] as Int16Array)[s] === INFINITO) return null
  const usadas: number[] = []
  // Da mais pesada para a mais leve: usa a anilha sempre que ela cabe numa montagem mínima. No empate, ganham as
  // mais pesadas (25 + 15 em vez de 20 + 20), como se carrega a barra.
  for (let i = n; i > 0 && s > 0; i--) {
    const p = t.pesos[i - 1] as number
    const usando = s >= p ? (t.minimo[i - 1] as Int16Array)[s - p]! + 1 : INFINITO
    if (usando === (t.minimo[i] as Int16Array)[s]) {
      usadas.push(p)
      s -= p
    }
  }
  return usadas.sort((a, b) => b - a).map((c) => c / 100)
}

export type Montagem = {
  /** Anilhas de cada lado, em kg, da mais pesada para a mais leve. */
  porLado: number[]
  /** A carga pedida dá para montar exatamente? */
  exata: boolean
  /** Cargas montáveis mais próximas abaixo e acima, quando a pedida não é exata. */
  abaixo: number | null
  acima: number | null
}

/** Como montar `cargaKg` (total, com a barra). Carga até o peso da barra: só a barra. */
export function montarCarga(cargaKg: number, barraKg: number, t: TabelaAnilhas): Montagem {
  const alvo2 = centesimos(cargaKg) - centesimos(barraKg)
  if (alvo2 <= 0)
    return { porLado: [], exata: alvo2 === 0, abaixo: null, acima: alvo2 < 0 ? barraKg : null }
  // Um lado é metade do que vai além da barra; ímpar em centésimos não fecha.
  const alvo = alvo2 / 2
  const exata = Number.isInteger(alvo) ? montarLado(t, alvo) : null
  if (exata) return { porLado: exata, exata: true, abaixo: null, acima: null }
  const final = t.minimo[t.pesos.length] as Int16Array
  let abaixo: number | null = null
  for (let s = Math.min(Math.floor(alvo), t.total); s >= 0; s--)
    if (final[s] !== INFINITO) {
      abaixo = s
      break
    }
  let acima: number | null = null
  for (let s = Math.ceil(alvo); s <= t.total; s++)
    if (final[s] !== INFINITO && s > alvo) {
      acima = s
      break
    }
  const carga = (s: number) => (centesimos(barraKg) + 2 * s) / 100
  return {
    porLado: abaixo === null ? [] : (montarLado(t, abaixo) ?? []),
    exata: false,
    abaixo: abaixo === null ? null : carga(abaixo),
    acima: acima === null ? null : carga(acima),
  }
}

/** Maior carga montável até `cargaKg` (no mínimo a barra), para arredondar o aquecimento (ADR-0041). */
export function cargaMontavelAbaixo(cargaKg: number, barraKg: number, t: TabelaAnilhas): number {
  const m = montarCarga(cargaKg, barraKg, t)
  if (m.exata) return Math.max(cargaKg, barraKg)
  return m.abaixo ?? barraKg
}
