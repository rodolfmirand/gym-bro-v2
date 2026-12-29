// Textos da prescrição na ficha (S2.3, ADR-0030).
import {
  incrementoPadraoKg,
  rotuloTipoSerie,
  type Equipamento,
  type Exercicio,
  type ExercicioPrescrito,
  type RegraProgressao,
  type ModoCarga,
  type SeriePrescrita,
  type TipoSerie,
} from '@gymbro/shared'
import { textoMeta } from '../../dados/aerobico'
import { formatarNumero } from '../../ui/formato'

/** "2 min", "1 min 30 s", "45 s". */
export function formatarDescanso(segundos: number): string {
  const min = Math.floor(segundos / 60)
  const s = segundos % 60
  if (min === 0) return `${s} s`
  return s === 0 ? `${min} min` : `${min} min ${s} s`
}

/** Tipos que mudam a execução e por isso aparecem no resumo, entre parênteses. */
const tiposComRotulo: ReadonlySet<TipoSerie> = new Set([
  'drop_set',
  'rest_pause',
  'myo_reps',
  'cluster',
])

/** "5", "8–12", "5+" (AMRAP: mínimo esperado). */
export function textoReps(s: Pick<SeriePrescrita, 'tipo' | 'repsMin' | 'repsMax'>): string {
  if (s.tipo === 'amrap') return `${s.repsMin}+`
  return s.repsMax > s.repsMin ? `${s.repsMin}–${s.repsMax}` : `${s.repsMin}`
}

/** Unidade da carga conforme o modo (ADR-0024). */
export function unidadeCarga(modo: ModoCarga): string {
  return modo === 'por_lado' ? 'kg por lado' : 'kg'
}

/** Alvo da série sem as reps: " a 80% @ 8", " com 100 kg", "". Espaços não separáveis mantêm cada parte numa linha só. */
export function textoAlvo(s: SeriePrescrita, modo: ModoCarga): string {
  const carga =
    s.percentual1RM !== null
      ? ` a\u00a0${formatarNumero(s.percentual1RM, 1)}%`
      : s.cargaKg !== null
        ? ` com\u00a0${formatarNumero(s.cargaKg)}\u00a0${unidadeCarga(modo)}`
        : ''
  const rpe = s.rpeAlvo !== null ? ` @\u00a0${formatarNumero(s.rpeAlvo, 1)}` : ''
  return carga + rpe
}

/** Uma série escrita sozinha: "Top set · 3 reps @ 8". */
export function textoSerie(s: SeriePrescrita, modo: ModoCarga): string {
  const reps = textoReps(s)
  return `${reps} ${reps === '1' ? 'rep' : 'reps'}${textoAlvo(s, modo)}`
}

/**
 * Resumo das séries (ADR-0030): séries seguidas iguais viram "N × reps", grupos se ligam com " + ".
 * Ex.: "aquec. 2 × 5 + 1 × 3 @ 8 + 3 × 5 a 80%".
 */
export function resumoSeries(series: SeriePrescrita[], modo: ModoCarga): string {
  const grupos: { texto: string; quantidade: number }[] = []
  for (const s of series) {
    const rotulo = tiposComRotulo.has(s.tipo) ? ` (${rotuloTipoSerie[s.tipo].toLowerCase()})` : ''
    const prefixo = s.tipo === 'aquecimento' ? 'aquec. ' : ''
    const corpo = `${textoReps(s)}${textoAlvo(s, modo)}${rotulo}`
    const chave = `${prefixo}|${corpo}`
    const ultimo = grupos.at(-1)
    if (ultimo && ultimo.texto === chave) ultimo.quantidade++
    else grupos.push({ texto: chave, quantidade: 1 })
  }
  if (grupos.length === 0) return 'sem séries'
  return grupos
    .map(({ texto, quantidade }) => {
      const [prefixo, corpo] = texto.split('|')
      return `${prefixo}${quantidade}\u00a0×\u00a0${corpo}`
    })
    .join(' + ')
}

/** Resumo completo para listas: "3 × 8–12 · descanso 2 min"; no aeróbico, a meta: "45 min · esforço 4". */
export function resumoPrescricao(p: ExercicioPrescrito, exercicio: Exercicio | undefined): string {
  if (p.metaAerobica) return textoMeta(exercicio?.aerobico ?? 'outro', p.metaAerobica) ?? 'sem meta'
  return `${resumoSeries(p.series, p.modoCarga)} · descanso ${formatarDescanso(p.descansoSegundos)}`
}

/** Nome de cada regra de progressão (ADR-0031). */
export const rotuloRegra: Record<RegraProgressao, string> = {
  dupla: 'Progressão dupla',
  rpe: 'RPE alvo',
  percentual: '% do 1RM',
  nenhuma: 'Nenhuma',
}

/** Faixas de reps das séries de trabalho (sem aquecimento), sem repetir: ["8–12"]. Vazio se não há faixa. */
export function faixasDaProgressao(series: SeriePrescrita[]): string[] {
  const faixas = series
    .filter((s) => s.tipo !== 'aquecimento' && s.tipo !== 'amrap' && s.repsMax > s.repsMin)
    .map((s) => `${s.repsMin}–${s.repsMax}`)
  return [...new Set(faixas)]
}

/** Linha da progressão no resumo: "Progressão dupla · +2,5 kg", "Progressão por RPE alvo". */
export function textoProgressao(p: ExercicioPrescrito, equipamento: Equipamento): string {
  switch (p.regraProgressao) {
    case 'dupla': {
      const inc = p.incrementoKg ?? incrementoPadraoKg(equipamento)
      return `Progressão dupla · +${formatarNumero(inc)}\u00a0${unidadeCarga(p.modoCarga)}`
    }
    case 'rpe':
      return 'Progressão por RPE alvo'
    case 'percentual':
      return 'Progressão por % do 1RM'
    case 'nenhuma':
      return 'Sem progressão automática'
  }
}
