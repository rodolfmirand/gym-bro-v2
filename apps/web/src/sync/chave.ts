import { RespostaPing, valorHeaderChave } from '@gymbro/shared'

// A chave fica só neste dispositivo (ADR-0006). Sem ela, o app funciona 100% local.
const CHAVE_STORAGE = 'gymbro:chave-sync'

export function lerChaveSync(): string | null {
  try {
    return localStorage.getItem(CHAVE_STORAGE)
  } catch {
    return null
  }
}

export function salvarChaveSync(chave: string | null): void {
  try {
    if (chave) localStorage.setItem(CHAVE_STORAGE, chave)
    else localStorage.removeItem(CHAVE_STORAGE)
  } catch {
    // Armazenamento indisponível (modo privado etc.): a chave vale só nesta sessão.
  }
}

export type ResultadoTeste =
  | { estado: 'conectado' }
  | { estado: 'chave_invalida' }
  | { estado: 'servidor_sem_chave' }
  | { estado: 'sem_conexao' }
  | { estado: 'erro'; detalhe: string }

/** Testa a chave contra `GET /api/ping`. O servidor pode demorar a acordar (suspensão da Railway). */
export async function testarConexao(chave: string): Promise<ResultadoTeste> {
  if (!navigator.onLine) return { estado: 'sem_conexao' }
  try {
    const resposta = await fetch('/api/ping', {
      headers: { authorization: valorHeaderChave(chave) },
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    })
    if (resposta.status === 401) return { estado: 'chave_invalida' }
    if (resposta.status === 503) return { estado: 'servidor_sem_chave' }
    if (!resposta.ok) return { estado: 'erro', detalhe: `HTTP ${resposta.status}` }
    const corpo = RespostaPing.safeParse(await resposta.json())
    return corpo.success
      ? { estado: 'conectado' }
      : { estado: 'erro', detalhe: 'resposta inesperada' }
  } catch (e) {
    if (e instanceof DOMException && e.name === 'TimeoutError') {
      return { estado: 'erro', detalhe: 'o servidor demorou demais para responder' }
    }
    return { estado: 'sem_conexao' }
  }
}
