// Backup manual em JSON (S6.4, ADR-0053): todos os registros das tabelas sincronizáveis, inclusive os excluídos,
// exatamente como no modelo. Gerado no aparelho, sem servidor e sem internet.
import { VERSAO_WEB } from '../versao'
import { banco as bancoPadrao, esquemas, type BancoGymBro, type NomeTabela } from './banco'

export const VERSAO_FORMATO_BACKUP = 1

export type Backup = {
  app: 'gymbro'
  versaoFormato: typeof VERSAO_FORMATO_BACKUP
  exportadoEm: number
  versaoApp: string
  tabelas: Record<NomeTabela, unknown[]>
}

export async function montarBackup(banco: BancoGymBro = bancoPadrao): Promise<Backup> {
  const nomes = Object.keys(esquemas) as NomeTabela[]
  const conteudos = await Promise.all(nomes.map((t) => banco.table(t).toArray()))
  return {
    app: 'gymbro',
    versaoFormato: VERSAO_FORMATO_BACKUP,
    exportadoEm: Date.now(),
    versaoApp: VERSAO_WEB,
    tabelas: Object.fromEntries(nomes.map((t, i) => [t, conteudos[i]!])) as Backup['tabelas'],
  }
}

/** "gymbro-backup-2026-12-06.json", com a data local. */
export function nomeArquivoBackup(instante: number): string {
  const d = new Date(instante)
  const dois = (n: number) => String(n).padStart(2, '0')
  return `gymbro-backup-${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}.json`
}

/** Monta o backup e baixa o arquivo. Devolve quantos registros foram exportados. */
export async function baixarBackup(): Promise<number> {
  const backup = await montarBackup()
  const arquivo = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(arquivo)
  const link = document.createElement('a')
  link.href = url
  link.download = nomeArquivoBackup(backup.exportadoEm)
  document.body.append(link)
  link.click()
  link.remove()
  // O download começa no clique; a URL pode ser liberada logo depois.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return Object.values(backup.tabelas).reduce((soma, lista) => soma + lista.length, 0)
}
