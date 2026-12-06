// Timer de descanso (S3.4, ADR-0008 e ADR-0040). Fica só no aparelho, na tabela `meta` (não sincroniza): o que
// importa é o horário de término, então fechar ou trocar de app não atrasa a conta. Com internet, o servidor manda
// também uma Web Push no término (ADR-0052).
import { useLiveQuery } from 'dexie-react-hooks'
import { agendarPush, cancelarPush } from '../pwa/push'
import { banco } from './banco'

export type Descanso = {
  sessaoId: string
  /** Série concluída que começou o descanso (desfazê-la cancela o timer). */
  serieId: string
  iniciadoEm: number
  /** Duração planejada, em segundos, já com os ajustes de ±15 s. */
  duracaoSegundos: number
  terminaEm: number
}

const CHAVE = 'descanso'
const CHAVE_CONVITE = 'conviteNotificacao'
export const AJUSTE_SEGUNDOS = 15

function ler(valor: string | number | undefined): Descanso | null {
  if (typeof valor !== 'string') return null
  try {
    return JSON.parse(valor) as Descanso
  } catch {
    return null
  }
}

/** Grava o descanso e agenda a push para o término (em segundo plano: offline, fica só o aviso local). */
async function gravar(d: Descanso) {
  await banco.meta.put({ chave: CHAVE, valor: JSON.stringify(d) })
  void agendarPush(d.terminaEm, `/treino/${d.sessaoId}`)
}

/** Descanso atual (`null` = nenhum); `undefined` enquanto carrega. */
export function useDescanso(): Descanso | null | undefined {
  return useLiveQuery(async () => ler((await banco.meta.get(CHAVE))?.valor))
}

/** Começa um descanso; substitui o que estiver correndo (ADR-0040). */
export async function iniciarDescanso(sessaoId: string, serieId: string, segundos: number) {
  const agora = Date.now()
  await gravar({
    sessaoId,
    serieId,
    iniciadoEm: agora,
    duracaoSegundos: segundos,
    terminaEm: agora + segundos * 1000,
  })
}

/** ±15 s só neste descanso. Tirar mais do que falta encerra o descanso, sem alarme. */
export async function ajustarDescanso(delta: number) {
  const d = ler((await banco.meta.get(CHAVE))?.valor)
  if (!d) return
  const terminaEm = d.terminaEm + delta * 1000
  if (terminaEm <= Date.now()) return encerrarDescanso()
  await gravar({ ...d, terminaEm, duracaoSegundos: Math.max(0, d.duracaoSegundos + delta) })
}

/** Pular ou fechar: some com a barra. */
export async function encerrarDescanso() {
  await banco.meta.delete(CHAVE)
  void cancelarPush()
}

/** Cancela o descanso se ele foi começado pela série (desfeita) ou pela sessão (descartada). */
export async function cancelarDescansoDe(filtro: { serieId?: string; sessaoId?: string }) {
  const d = ler((await banco.meta.get(CHAVE))?.valor)
  if (!d) return
  if (d.serieId === filtro.serieId || d.sessaoId === filtro.sessaoId) await encerrarDescanso()
}

/** O convite "Avisar com notificação?" foi dispensado (ADR-0040)? */
export function useConviteDispensado(): boolean | undefined {
  return useLiveQuery(async () => (await banco.meta.get(CHAVE_CONVITE))?.valor === 'dispensado')
}

export async function dispensarConvite() {
  await banco.meta.put({ chave: CHAVE_CONVITE, valor: 'dispensado' })
}
