// Gerador de aquecimento (S3.5, ADR-0041): uma rampa até a carga de trabalho, arredondada ao que dá para montar.
import type { Equipamento, SeriePrescrita } from '@gymbro/shared'
import { cargaMontavelAbaixo, type TabelaAnilhas } from '@gymbro/shared'

type Passo = { fracao: number | 'barra'; reps: number }

const RAMPA_BARRA: Passo[] = [
  { fracao: 'barra', reps: 10 },
  { fracao: 0.4, reps: 5 },
  { fracao: 0.6, reps: 3 },
  { fracao: 0.8, reps: 2 },
]
const RAMPA_OUTROS: Passo[] = [
  { fracao: 0.5, reps: 8 },
  { fracao: 0.75, reps: 4 },
]
/** Primeira série de trabalho com até tantas reps é de força: a rampa ganha 90% × 1. */
const REPS_FORCA = 5

export type EntradaAquecimento = {
  cargaTrabalhoKg: number
  repsTrabalho: number
  equipamento: Equipamento
  /** Na barra (calculadora de anilhas valendo, ADR-0041): o peso da barra e as anilhas. */
  barra: { pesoKg: number; tabela: TabelaAnilhas } | null
  /** Incremento do equipamento, para arredondar fora da barra (ADR-0031). */
  incrementoKg: number
}

/**
 * Séries de aquecimento até a carga de trabalho. Saem os passos que repetem a carga do anterior, os abaixo da
 * barra e os que chegam à carga de trabalho; carga leve pode dar uma lista vazia.
 */
export function gerarAquecimento(e: EntradaAquecimento): SeriePrescrita[] {
  const base = e.barra ? RAMPA_BARRA : RAMPA_OUTROS
  const passos: Passo[] = e.repsTrabalho <= REPS_FORCA ? [...base, { fracao: 0.9, reps: 1 }] : base
  const arredondar = (kg: number) =>
    e.barra
      ? cargaMontavelAbaixo(kg, e.barra.pesoKg, e.barra.tabela)
      : Math.floor(kg / e.incrementoKg + 1e-9) * e.incrementoKg
  const series: SeriePrescrita[] = []
  let anterior = 0
  for (const p of passos) {
    const carga =
      p.fracao === 'barra' ? (e.barra?.pesoKg ?? 0) : arredondar(e.cargaTrabalhoKg * p.fracao)
    const minimo = e.barra && p.fracao !== 'barra' ? e.barra.pesoKg : 0
    if (carga <= 0 || carga <= anterior || carga < minimo || carga >= e.cargaTrabalhoKg) continue
    series.push({
      tipo: 'aquecimento',
      repsMin: p.reps,
      repsMax: p.reps,
      cargaKg: Math.round(carga * 100) / 100,
      rpeAlvo: null,
      percentual1RM: null,
    })
    anterior = carga
  }
  return series
}
