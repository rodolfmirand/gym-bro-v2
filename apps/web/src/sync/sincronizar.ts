// Ordem e gatilhos da sincronização (ADR-0005, ADR-0050): pull de todas as páginas, depois push da fila. Um sync de
// cada vez; um pedido durante um sync em andamento roda logo depois dele.
import { useLiveQuery } from 'dexie-react-hooks'
import { useSyncExternalStore } from 'react'
import { banco as bancoPadrao, type BancoGymBro } from '../dados/banco'
import { corrigirProgramasAtivos } from '../dados/programas'
import { garantirInscricao } from '../pwa/push'
import { lerChaveSync } from './chave'
import { aplicarPull, confirmarPush, enfileirarTudo, lerMeta, lotesDaFila, META } from './motor'
import { ErroSync, pull, push } from './servidor'

export type EstadoSync =
  /** Sem chave: o app funciona só local (ADR-0006). */
  | 'sem_chave'
  | 'ocioso'
  | 'sincronizando'
  /** Sem internet ou sem resposta do servidor: tenta de novo no próximo gatilho. */
  | 'sem_conexao'
  | 'erro'

type Status = { estado: EstadoSync; erro: string | null }

let status: Status = { estado: lerChaveSync() ? 'ocioso' : 'sem_chave', erro: null }
const ouvintes = new Set<() => void>()

function mudar(novo: Status) {
  status = novo
  for (const ouvir of ouvintes) ouvir()
}

let emAndamento: Promise<void> | null = null
let deNovo = false
let ultimaTentativa = 0

/** Sincroniza agora. Se já houver um sync rodando, outro roda logo depois dele (e a promessa espera os dois). */
export function sincronizar(banco: BancoGymBro = bancoPadrao): Promise<void> {
  if (emAndamento) {
    deNovo = true
    return emAndamento
  }
  emAndamento = (async () => {
    do {
      deNovo = false
      await rodar(banco)
    } while (deNovo)
  })().finally(() => {
    emAndamento = null
  })
  return emAndamento
}

async function rodar(banco: BancoGymBro): Promise<void> {
  ultimaTentativa = Date.now()
  const chave = lerChaveSync()
  if (!chave) return mudar({ estado: 'sem_chave', erro: null })
  if (!navigator.onLine) return mudar({ estado: 'sem_conexao', erro: null })
  mudar({ estado: 'sincronizando', erro: null })

  try {
    // Pull. Servidor desconhecido (primeira vez ou banco recriado): baixa tudo desde 0 e sobe tudo (S5.4).
    let desde = (await lerMeta<number>(banco, META.cursor)) ?? 0
    let pagina = await pull(chave, desde)
    if (pagina.servidorId !== (await lerMeta<string>(banco, META.servidor))) {
      if (desde !== 0) {
        desde = 0
        pagina = await pull(chave, 0)
      }
      await enfileirarTudo(banco)
      await banco.meta.put({ chave: META.servidor, valor: pagina.servidorId })
    }
    for (;;) {
      await aplicarPull(banco, pagina.registros)
      await banco.meta.put({ chave: META.cursor, valor: pagina.cursor })
      if (!pagina.temMais) break
      pagina = await pull(chave, pagina.cursor)
    }

    // Regras que o "última escrita vence" por registro não garante; a correção sobe no push logo abaixo.
    if (banco === bancoPadrao) {
      const desativados = await corrigirProgramasAtivos()
      if (desativados > 0)
        console.info(`[sync] ${desativados} programa(s) ativo(s) a mais desativado(s)`)
    }

    // Push da fila, em lotes.
    let recusados = 0
    for (const lote of await lotesDaFila(banco)) {
      const resposta = await push(chave, { registros: lote.registros })
      await confirmarPush(banco, lote, resposta.invalidos)
      recusados += resposta.invalidos.length
      for (const i of resposta.invalidos)
        console.warn(`[sync] ${i.tabela}/${i.id} recusado pelo servidor: ${i.erro}`)
    }

    await banco.meta.put({ chave: META.ultima, valor: Date.now() })
    mudar(
      recusados > 0
        ? {
            estado: 'erro',
            erro: `${recusados} ${recusados === 1 ? 'alteração recusada' : 'alterações recusadas'} pelo servidor.`,
          }
        : { estado: 'ocioso', erro: null },
    )
  } catch (e) {
    if (e instanceof ErroSync && e.semConexao) return mudar({ estado: 'sem_conexao', erro: null })
    console.error('[sync] falhou', e)
    mudar({ estado: 'erro', erro: e instanceof ErroSync ? e.message : 'Falha inesperada.' })
  }
}

/** Avisa que a chave mudou (salva ou removida). */
export function chaveMudou(): void {
  if (!lerChaveSync()) mudar({ estado: 'sem_chave', erro: null })
  else {
    void sincronizar()
    // A push do descanso usa a mesma chave (ADR-0052).
    void garantirInscricao()
  }
}

/** Intervalo mínimo entre syncs disparados pelo app voltar para a frente. */
const INTERVALO_VISIBILIDADE_MS = 60_000

let iniciado = false

/** Gatilhos automáticos (ADR-0050): abrir o app, voltar a conexão e o app voltar para a frente. */
export function iniciarSync(): void {
  if (iniciado) return
  iniciado = true
  window.addEventListener('online', () => void sincronizar())
  window.addEventListener('offline', () => {
    if (status.estado !== 'sem_chave') mudar({ estado: 'sem_conexao', erro: null })
  })
  document.addEventListener('visibilitychange', () => {
    if (
      document.visibilityState === 'visible' &&
      Date.now() - ultimaTentativa >= INTERVALO_VISIBILIDADE_MS
    )
      void sincronizar()
  })
  void sincronizar()
}

function inscrever(ouvir: () => void) {
  ouvintes.add(ouvir)
  return () => ouvintes.delete(ouvir)
}

export type ResumoSync = Status & {
  /** Registros alterados que ainda não subiram. */
  pendentes: number | undefined
  /** Instante do último sync completo neste aparelho. */
  ultimaSync: number | null | undefined
}

/** Estado do sync para a tela: estado atual, pendências na fila e o último sync completo. */
export function useStatusSync(): ResumoSync {
  const atual = useSyncExternalStore(
    inscrever,
    () => status,
    () => status,
  )
  const local = useLiveQuery(async () => ({
    pendentes: await bancoPadrao.filaSync.count(),
    ultimaSync: (await lerMeta<number>(bancoPadrao, META.ultima)) ?? null,
  }))
  return { ...atual, pendentes: local?.pendentes, ultimaSync: local?.ultimaSync }
}
