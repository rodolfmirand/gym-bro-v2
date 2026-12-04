// Recordes na web (S4.2, ADR-0045): o histórico de um exercício e os textos dos recordes. As regras ficam no
// shared (`recordesDaSerie`, `marcarRecordes`, `recordesDoExercicio`).
import { recordesDoExercicio, type Recorde, type SerieExecutada } from '@gymbro/shared'
import { Dexie } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'
import { formatarNumero } from '../ui/formato'
import { banco } from './banco'

/** Todas as séries do exercício (sem as excluídas), da mais antiga para a mais recente. */
export async function historicoDoExercicio(exercicioId: string): Promise<SerieExecutada[]> {
  const series = await banco.seriesExecutadas
    .where('[exercicioId+concluidaEm]')
    .between([exercicioId, Dexie.minKey], [exercicioId, Dexie.maxKey])
    .toArray()
  return series.filter((s) => s.deletedAt === null)
}

/** Recordes atuais do exercício, por base; `undefined` enquanto carrega. */
export function useRecordesDoExercicio(exercicioId: string | undefined) {
  return useLiveQuery(
    async () => (exercicioId ? recordesDoExercicio(await historicoDoExercicio(exercicioId)) : []),
    [exercicioId],
  )
}

const kg = (valor: number, casas = 1) => `${formatarNumero(valor, casas)} kg`

/** Nome curto do recorde. */
export const rotuloRecorde: Record<Recorde['tipo'], string> = {
  um_rm: '1RM',
  e1rm: 'e1RM',
  reps: 'reps',
  volume: 'volume',
}

/** O valor do recorde: "150 kg", "160,3 kg", "100 kg × 8", "3.200 kg". */
export function valorRecorde(r: Recorde): string {
  switch (r.tipo) {
    case 'reps':
      return r.cargaKg > 0 ? `${kg(r.cargaKg, 2)} × ${r.valor}` : `${r.valor} reps`
    case 'volume':
      return kg(Math.round(r.valor), 0)
    case 'um_rm':
      return kg(r.valor, 2)
    case 'e1rm':
      return kg(r.valor)
  }
}

/** O de antes, para o aviso: "(antes 155 kg)", "(antes × 7)"; vazio se não havia. */
function antes(r: Recorde): string {
  if (r.anterior === null) return ''
  if (r.tipo === 'reps') return ` (antes × ${r.anterior})`
  if (r.tipo === 'volume') return ` (antes ${kg(Math.round(r.anterior), 0)})`
  return ` (antes ${kg(r.anterior, r.tipo === 'e1rm' ? 1 : 2)})`
}

/**
 * Aviso na hora da série (ADR-0045): o recorde principal ("Recorde de e1RM: 160,3 kg (antes 155 kg)") e quantos
 * outros a série bateu. `recordes` vem na ordem de importância.
 */
export function textoAvisoRecorde(recordes: Recorde[]): {
  principal: string
  outros: string | null
} {
  const [r, ...resto] = recordes
  if (!r) return { principal: '', outros: null }
  return {
    principal: `Recorde de ${rotuloRecorde[r.tipo]}: ${valorRecorde(r)}${antes(r)}`,
    outros:
      resto.length === 0 ? null : resto.length === 1 ? '+1 recorde' : `+${resto.length} recordes`,
  }
}
