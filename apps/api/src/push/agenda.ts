// Agenda da Web Push do fim do descanso (ADR-0052): um aviso por inscrição, guardado no banco e disparado por um
// `setTimeout` no processo. Ao subir, a API retoma o que estava pendente.
import { mensagemFimDescanso, type InscricaoPush, type MensagemPush } from '@gymbro/shared'
import { and, eq, isNotNull, sql } from 'drizzle-orm'
import { inscricoesPush } from '../banco/schema'
import type { BancoSync } from '../banco/sync'

/** Aviso mais atrasado que isto não sai: o descanso já passou faz tempo. */
export const ATRASO_MAXIMO_MS = 60_000

/** `expirada`: o serviço de push diz que a inscrição não existe mais (404/410), então ela é apagada. */
export type ResultadoEnvio = 'ok' | 'expirada' | 'falhou'
export type Envio = (inscricao: InscricaoPush, mensagem: MensagemPush) => Promise<ResultadoEnvio>

export function criarAgendaPush(db: BancoSync, enviar: Envio, relogio: () => number = Date.now) {
  const timers = new Map<string, ReturnType<typeof setTimeout>>()

  function programar(endpoint: string, quando: number) {
    clearTimeout(timers.get(endpoint))
    timers.set(
      endpoint,
      setTimeout(() => void disparar(endpoint), Math.max(0, quando - relogio())),
    )
  }

  async function limpar(endpoint: string, agendadoPara: number) {
    await db
      .update(inscricoesPush)
      .set({ agendadoPara: null, url: null, atualizadaEm: sql`now()` })
      .where(
        and(eq(inscricoesPush.endpoint, endpoint), eq(inscricoesPush.agendadoPara, agendadoPara)),
      )
  }

  async function disparar(endpoint: string) {
    timers.delete(endpoint)
    try {
      const [linha] = await db
        .select()
        .from(inscricoesPush)
        .where(eq(inscricoesPush.endpoint, endpoint))
      if (!linha || linha.agendadoPara === null) return
      const agora = relogio()
      // Reagendado para mais tarde enquanto o timer corria: espera o novo horário.
      if (linha.agendadoPara > agora + 1000) return programar(endpoint, linha.agendadoPara)
      if (agora - linha.agendadoPara <= ATRASO_MAXIMO_MS) {
        const resultado = await enviar(
          { endpoint, keys: { p256dh: linha.p256dh, auth: linha.auth } },
          mensagemFimDescanso(linha.url ?? '/'),
        )
        if (resultado === 'expirada') {
          await db.delete(inscricoesPush).where(eq(inscricoesPush.endpoint, endpoint))
          return
        }
      }
      await limpar(endpoint, linha.agendadoPara)
    } catch (e) {
      console.error('[push] falha ao disparar', e)
    }
  }

  return {
    /** Grava ou atualiza a inscrição do aparelho. Não mexe no que estiver agendado. */
    async inscrever(inscricao: InscricaoPush): Promise<void> {
      await db
        .insert(inscricoesPush)
        .values({
          endpoint: inscricao.endpoint,
          p256dh: inscricao.keys.p256dh,
          auth: inscricao.keys.auth,
        })
        .onConflictDoUpdate({
          target: inscricoesPush.endpoint,
          set: {
            p256dh: inscricao.keys.p256dh,
            auth: inscricao.keys.auth,
            atualizadaEm: sql`now()`,
          },
        })
    },

    /** Agenda (ou reagenda) o aviso. `false` se a inscrição não existe no servidor. */
    async agendar(endpoint: string, terminaEm: number, url: string): Promise<boolean> {
      const linhas = await db
        .update(inscricoesPush)
        .set({ agendadoPara: terminaEm, url, atualizadaEm: sql`now()` })
        .where(eq(inscricoesPush.endpoint, endpoint))
        .returning({ endpoint: inscricoesPush.endpoint })
      if (linhas.length === 0) return false
      programar(endpoint, terminaEm)
      return true
    },

    async cancelar(endpoint: string): Promise<void> {
      clearTimeout(timers.get(endpoint))
      timers.delete(endpoint)
      await db
        .update(inscricoesPush)
        .set({ agendadoPara: null, url: null, atualizadaEm: sql`now()` })
        .where(eq(inscricoesPush.endpoint, endpoint))
    },

    /** Na subida: reprograma os avisos pendentes no banco. Devolve quantos voltaram para a agenda. */
    async retomar(): Promise<number> {
      const pendentes = await db
        .select({ endpoint: inscricoesPush.endpoint, agendadoPara: inscricoesPush.agendadoPara })
        .from(inscricoesPush)
        .where(isNotNull(inscricoesPush.agendadoPara))
      let total = 0
      for (const p of pendentes) {
        if (p.agendadoPara === null) continue
        if (relogio() - p.agendadoPara > ATRASO_MAXIMO_MS) await limpar(p.endpoint, p.agendadoPara)
        else {
          programar(p.endpoint, p.agendadoPara)
          total++
        }
      }
      return total
    },

    /** Para os timers (testes e encerramento). */
    parar(): void {
      for (const t of timers.values()) clearTimeout(t)
      timers.clear()
    },
  }
}

export type AgendaPush = ReturnType<typeof criarAgendaPush>
