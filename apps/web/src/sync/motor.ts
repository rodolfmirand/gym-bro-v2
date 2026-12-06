// Passos da sincronização no banco local (ADR-0050): aplicar o pull, montar e confirmar o push, e pôr tudo na fila
// no primeiro sync com um servidor. As chamadas à API ficam em `servidor.ts`; a ordem, em `sincronizar.ts`.
import {
  LIMITE_PUSH,
  validarRegistroSync,
  vence,
  type RegistroInvalido,
  type RegistroSync,
} from '@gymbro/shared'
import { esquemas, type BancoGymBro, type NomeTabela, type PendenciaSync } from '../dados/banco'

type Versionado = { id: string; updatedAt: number; deviceId: string }
type ChaveFila = [NomeTabela, string]

const TABELAS = Object.keys(esquemas) as NomeTabela[]

/** Valores do sync guardados no aparelho (tabela `meta`). */
export const META = {
  cursor: 'cursorSync',
  servidor: 'servidorSync',
  ultima: 'ultimaSync',
} as const

export async function lerMeta<T extends string | number>(
  banco: BancoGymBro,
  chave: string,
): Promise<T | undefined> {
  return (await banco.meta.get(chave))?.valor as T | undefined
}

/**
 * Grava os registros do pull que vencem os locais. Quando o remoto vence um registro que estava na fila, a
 * pendência sai (a alteração local perdeu). Nada do pull entra na fila. Devolve quantos foram gravados.
 */
export async function aplicarPull(banco: BancoGymBro, itens: RegistroSync[]): Promise<number> {
  const porTabela = new Map<NomeTabela, Versionado[]>()
  for (const item of itens) {
    const r = validarRegistroSync(item.tabela, item.registro)
    if (!r.ok) {
      console.warn(`[sync] registro de ${item.tabela} ignorado no pull: ${r.erro}`)
      continue
    }
    porTabela.set(item.tabela, [...(porTabela.get(item.tabela) ?? []), r.registro])
  }
  if (porTabela.size === 0) return 0

  let gravados = 0
  const tabelas = [...porTabela.keys()]
  await banco.transaction(
    'rw',
    [...tabelas.map((t) => banco.table(t)), banco.filaSync],
    async () => {
      for (const [tabela, remotos] of porTabela) {
        const locais = (await banco.table(tabela).bulkGet(remotos.map((r) => r.id))) as (
          Versionado | undefined
        )[]
        const vencedores = remotos.filter((r, i) => {
          const local = locais[i]
          return !local || vence(r, local)
        })
        if (vencedores.length === 0) continue
        await banco.table(tabela).bulkPut(vencedores)
        await banco.table('filaSync').bulkDelete(vencedores.map((r): ChaveFila => [tabela, r.id]))
        gravados += vencedores.length
      }
    },
  )
  return gravados
}

/** Um lote para o push: o estado atual de cada registro, e a versão enviada para confirmar depois. */
export type LotePush = {
  registros: RegistroSync[]
  enviados: { tabela: NomeTabela; id: string; updatedAt: number }[]
}

/** Divide a fila atual em lotes de até 500 registros. Pendências sem registro saem da fila. */
export async function lotesDaFila(banco: BancoGymBro): Promise<LotePush[]> {
  const fila = await banco.filaSync.orderBy('enfileiradoEm').toArray()
  const lotes: LotePush[] = []
  for (let i = 0; i < fila.length; i += LIMITE_PUSH) {
    const parte = fila.slice(i, i + LIMITE_PUSH)
    const lote: LotePush = { registros: [], enviados: [] }
    const orfas: ChaveFila[] = []
    for (const tabela of TABELAS) {
      const daTabela = parte.filter((p) => p.tabela === tabela)
      if (daTabela.length === 0) continue
      const registros = (await banco.table(tabela).bulkGet(daTabela.map((p) => p.idRegistro))) as (
        (Versionado & Record<string, unknown>) | undefined
      )[]
      registros.forEach((registro, j) => {
        if (!registro) return orfas.push([tabela, daTabela[j]!.idRegistro])
        lote.registros.push({ tabela, registro })
        lote.enviados.push({ tabela, id: registro.id, updatedAt: registro.updatedAt })
      })
    }
    if (orfas.length > 0) await banco.table('filaSync').bulkDelete(orfas)
    if (lote.registros.length > 0) lotes.push(lote)
  }
  return lotes
}

/**
 * Tira da fila o que o servidor recebeu (aceito ou já tinha versão igual ou mais nova). Um registro que mudou
 * durante o envio, ou que o servidor recusou, continua na fila.
 */
export async function confirmarPush(
  banco: BancoGymBro,
  lote: LotePush,
  invalidos: RegistroInvalido[],
): Promise<void> {
  const recusados = new Set(invalidos.map((i) => `${i.tabela}\u0000${i.id}`))
  const tabelas = [...new Set(lote.enviados.map((e) => e.tabela))]
  await banco.transaction(
    'rw',
    [...tabelas.map((t) => banco.table(t)), banco.filaSync],
    async () => {
      const sair: ChaveFila[] = []
      for (const tabela of tabelas) {
        const enviados = lote.enviados.filter((e) => e.tabela === tabela)
        const atuais = (await banco.table(tabela).bulkGet(enviados.map((e) => e.id))) as (
          Versionado | undefined
        )[]
        enviados.forEach((e, j) => {
          if (recusados.has(`${tabela}\u0000${e.id}`)) return
          if (atuais[j]?.updatedAt === e.updatedAt) sair.push([tabela, e.id])
        })
      }
      await banco.table('filaSync').bulkDelete(sair)
    },
  )
}

/**
 * Primeiro sync com um servidor (ADR-0050): põe na fila todo registro feito ou mexido pelo usuário. Os da
 * biblioteca intocados (`updatedAt` 0) ficam de fora, porque todo aparelho já os tem.
 */
export async function enfileirarTudo(banco: BancoGymBro, agora = Date.now()): Promise<number> {
  let total = 0
  for (const tabela of TABELAS) {
    const ids = (await banco.table(tabela).where('updatedAt').above(0).primaryKeys()) as string[]
    const pendencias: PendenciaSync[] = ids.map((idRegistro) => ({
      tabela,
      idRegistro,
      enfileiradoEm: agora,
    }))
    await banco.filaSync.bulkPut(pendencias)
    total += ids.length
  }
  return total
}
