// Web Push do fim do descanso no app (ADR-0052): inscrição no navegador e agendamento no servidor. Só com a chave de
// sincronização e a permissão de notificação; qualquer falha é silenciosa e o aviso local (ADR-0040) continua.
import {
  RespostaChavePush,
  valorHeaderChave,
  type PedidoAgendamentoPush,
  type PedidoCancelamentoPush,
  type PedidoInscricaoPush,
} from '@gymbro/shared'
import { lerChaveSync } from '../sync/chave'
import { notificacaoSuportada } from './alarme'

const ESPERA_MS = 15_000

function pushSuportada(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && notificacaoSuportada()
}

async function chamar(caminho: string, init: RequestInit = {}): Promise<Response> {
  const chave = lerChaveSync()
  if (!chave) throw new Error('sem chave')
  return fetch(caminho, {
    ...init,
    headers: {
      authorization: valorHeaderChave(chave),
      ...(init.body ? { 'content-type': 'application/json' } : {}),
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(ESPERA_MS),
  })
}

/** Chave VAPID em base64url → bytes, como o `pushManager.subscribe` pede. */
function bytesDaChave(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/')
  const binario = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4))
  const bytes = new Uint8Array(new ArrayBuffer(binario.length))
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i)
  return bytes
}

function mesmaChave(a: ArrayBuffer | null | undefined, b: Uint8Array): boolean {
  if (!a || a.byteLength !== b.length) return false
  const x = new Uint8Array(a)
  return x.every((v, i) => v === b[i])
}

async function inscrever(): Promise<string | null> {
  if (!pushSuportada() || Notification.permission !== 'granted') return null
  if (!lerChaveSync() || !navigator.onLine) return null
  // Sem service worker (em desenvolvimento, por exemplo), não há push.
  const registro = await navigator.serviceWorker.getRegistration()
  if (!registro) return null

  const resposta = await chamar('/api/push/chave')
  if (!resposta.ok) return null
  const corpo = RespostaChavePush.safeParse(await resposta.json())
  if (!corpo.success) return null
  const chave = bytesDaChave(corpo.data.chavePublica)

  let inscricao = await registro.pushManager.getSubscription()
  // Inscrição feita com outra chave VAPID (chaves trocadas no servidor): refaz.
  if (inscricao && !mesmaChave(inscricao.options.applicationServerKey, chave)) {
    await inscricao.unsubscribe()
    inscricao = null
  }
  inscricao ??= await registro.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: chave,
  })

  const pedido = { inscricao: inscricao.toJSON() } as PedidoInscricaoPush
  const salva = await chamar('/api/push/inscricao', {
    method: 'PUT',
    body: JSON.stringify(pedido),
  })
  return salva.ok ? inscricao.endpoint : null
}

let inscricaoAtual: Promise<string | null> | null = null

/**
 * Garante a inscrição de push deste aparelho no servidor, uma vez por abertura do app. Devolve o endpoint, ou `null`
 * se a push não está disponível agora (sem chave, sem permissão, offline, servidor sem VAPID).
 */
export function garantirInscricao(): Promise<string | null> {
  inscricaoAtual ??= inscrever().catch((e: unknown) => {
    console.warn('[push] inscrição indisponível:', e)
    return null
  })
  const atual = inscricaoAtual
  // Sem sucesso, tenta de novo na próxima chamada (pode ter sido só falta de conexão).
  void atual.then((endpoint) => {
    if (endpoint === null && inscricaoAtual === atual) inscricaoAtual = null
  })
  return atual
}

/** Agenda a push para o término do descanso. Falha em silêncio: o aviso local continua (ADR-0052). */
export async function agendarPush(terminaEm: number, url: string): Promise<void> {
  try {
    for (let tentativa = 0; tentativa < 2; tentativa++) {
      const endpoint = await garantirInscricao()
      if (!endpoint) return
      const pedido: PedidoAgendamentoPush = { endpoint, terminaEm, url }
      const resposta = await chamar('/api/push/agendamento', {
        method: 'PUT',
        body: JSON.stringify(pedido),
      })
      // 404: o servidor não conhece a inscrição (banco recriado, inscrição expirada): inscreve de novo.
      if (resposta.status !== 404) return
      inscricaoAtual = null
    }
  } catch (e) {
    console.warn('[push] agendamento falhou:', e)
  }
}

/** Cancela a push agendada (pular, fechar, desfazer). Só se este aparelho já se inscreveu nesta abertura. */
export async function cancelarPush(): Promise<void> {
  try {
    const endpoint = await inscricaoAtual
    if (!endpoint) return
    const pedido: PedidoCancelamentoPush = { endpoint }
    await chamar('/api/push/agendamento', { method: 'DELETE', body: JSON.stringify(pedido) })
  } catch (e) {
    console.warn('[push] cancelamento falhou:', e)
  }
}
