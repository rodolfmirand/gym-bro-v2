// Chamadas de push e pull à API (ADR-0050), com a chave do aparelho (ADR-0006).
import {
  RespostaPull,
  RespostaPush,
  valorHeaderChave,
  type PedidoPush,
  type RespostaErro,
} from '@gymbro/shared'

/** Falha de sync com uma mensagem para o usuário. `semConexao` não conta como erro na tela. */
export class ErroSync extends Error {
  constructor(
    mensagem: string,
    readonly semConexao = false,
  ) {
    super(mensagem)
  }
}

/** O servidor pode estar acordando da suspensão da Railway, então a espera é longa. */
const ESPERA_MS = 30_000

async function chamar<T>(
  chave: string,
  caminho: string,
  schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false } },
  init: RequestInit = {},
): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(caminho, {
      ...init,
      headers: {
        ...init.headers,
        authorization: valorHeaderChave(chave),
        ...(init.body ? { 'content-type': 'application/json' } : {}),
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(ESPERA_MS),
    })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'TimeoutError')
      throw new ErroSync('O servidor demorou demais para responder.')
    throw new ErroSync('Sem conexão com o servidor.', true)
  }
  if (resposta.status === 401) throw new ErroSync('Chave inválida.')
  if (!resposta.ok) {
    const corpo = (await resposta.json().catch(() => null)) as RespostaErro | null
    throw new ErroSync(corpo?.erro ?? `O servidor respondeu ${resposta.status}.`)
  }
  const dados = schema.safeParse(await resposta.json().catch(() => null))
  if (!dados.success) throw new ErroSync('Resposta inesperada do servidor.')
  return dados.data
}

export function pull(chave: string, desde: number): Promise<RespostaPull> {
  return chamar(chave, `/api/sync/pull?desde=${desde}`, RespostaPull)
}

export function push(chave: string, pedido: PedidoPush): Promise<RespostaPush> {
  return chamar(chave, '/api/sync/push', RespostaPush, {
    method: 'POST',
    body: JSON.stringify(pedido),
  })
}
