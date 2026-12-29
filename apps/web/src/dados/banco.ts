// Banco local (IndexedDB via Dexie): a fonte da verdade dos dados (ADR-0005, ADR-0023).
import {
  esquemas,
  type AerobicoExecutado,
  type Configuracoes,
  type DiaTreino,
  type Exercicio,
  type ExercicioPrescrito,
  type ExercicioSessao,
  type Programa,
  type SemanaPrograma,
  type SerieExecutada,
  type Sessao,
} from '@gymbro/shared'
import { Dexie, type EntityTable } from 'dexie'

export { esquemas }

export type NomeTabela = keyof typeof esquemas

export type RegistroDe<T extends NomeTabela> = {
  exercicios: Exercicio
  programas: Programa
  semanasPrograma: SemanaPrograma
  diasTreino: DiaTreino
  exerciciosPrescritos: ExercicioPrescrito
  sessoes: Sessao
  exerciciosSessao: ExercicioSessao
  seriesExecutadas: SerieExecutada
  aerobicosExecutados: AerobicoExecutado
  configuracoes: Configuracoes
}[T]

/** Valores avulsos do aparelho, fora do modelo de dados (id do aparelho, timer de descanso, versão do seed). */
export interface MetaLocal {
  chave: string
  valor: string | number
}

export class BancoGymBro extends Dexie {
  exercicios!: EntityTable<Exercicio, 'id'>
  programas!: EntityTable<Programa, 'id'>
  semanasPrograma!: EntityTable<SemanaPrograma, 'id'>
  diasTreino!: EntityTable<DiaTreino, 'id'>
  exerciciosPrescritos!: EntityTable<ExercicioPrescrito, 'id'>
  sessoes!: EntityTable<Sessao, 'id'>
  exerciciosSessao!: EntityTable<ExercicioSessao, 'id'>
  seriesExecutadas!: EntityTable<SerieExecutada, 'id'>
  aerobicosExecutados!: EntityTable<AerobicoExecutado, 'id'>
  configuracoes!: EntityTable<Configuracoes, 'id'>
  meta!: EntityTable<MetaLocal, 'chave'>

  constructor(nome = 'gymbro') {
    super(nome)
    // Só campos indexados entram aqui; `null` não é indexável no IndexedDB, então `deletedAt` é filtrado em memória.
    this.version(1).stores({
      exercicios: 'id, updatedAt, nome, variacaoDeId, equipamento, *musculosPrimarios',
      programas: 'id, updatedAt',
      diasTreino: 'id, updatedAt, programaId',
      exerciciosPrescritos: 'id, updatedAt, diaTreinoId, exercicioId',
      sessoes: 'id, updatedAt, iniciadaEm, programaId',
      seriesExecutadas: 'id, updatedAt, sessaoId, [exercicioId+concluidaEm]',
      configuracoes: 'id, updatedAt',
      filaSync: '[tabela+idRegistro], enfileiradoEm',
      meta: 'chave',
    })
    // Semanas do programa (ADR-0028). Ainda não havia tela de programas, então não há dados a migrar.
    this.version(2).stores({
      semanasPrograma: 'id, updatedAt, programaId',
      diasTreino: 'id, updatedAt, programaId, semanaId',
    })
    // Incremento da progressão (ADR-0031): vazio = padrão do equipamento. Não muda índices.
    this.version(3)
      .stores({})
      .upgrade((tx) =>
        tx
          .table('exerciciosPrescritos')
          .toCollection()
          .modify((p: { incrementoKg?: number | null }) => {
            if (p.incrementoKg === undefined) p.incrementoKg = null
          }),
      )
    // Plano da sessão (ADR-0037). Ainda não havia tela de treino, então não há séries a migrar.
    this.version(4).stores({
      exerciciosSessao: 'id, updatedAt, sessaoId',
      seriesExecutadas: 'id, updatedAt, sessaoId, exercicioSessaoId, [exercicioId+concluidaEm]',
    })
    // Nota da série (ADR-0039). Não muda índices; as séries já gravadas ficam sem nota.
    this.version(5)
      .stores({})
      .upgrade((tx) =>
        tx
          .table('seriesExecutadas')
          .toCollection()
          .modify((s: { notas?: string }) => {
            if (s.notas === undefined) s.notas = ''
          }),
      )
    // Treino pulado e ativação do programa (ADR-0042). Não muda índices. Programas já ativos contam como
    // ativados agora, para nada ser marcado como pulado para trás.
    this.version(6)
      .stores({})
      .upgrade(async (tx) => {
        await tx
          .table('sessoes')
          .toCollection()
          .modify((s: { pulada?: boolean }) => {
            if (s.pulada === undefined) s.pulada = false
          })
        const agora = Date.now()
        await tx
          .table('programas')
          .toCollection()
          .modify((p: { ativo: boolean; ativadoEm?: number | null }) => {
            if (p.ativadoEm === undefined) p.ativadoEm = p.ativo ? agora : null
          })
      })
    // Metas de volume em faixa (ADR-0049). Não muda índices; um número que já estivesse gravado vira { min, max }.
    this.version(7)
      .stores({})
      .upgrade((tx) =>
        tx
          .table('configuracoes')
          .toCollection()
          .modify((c: { metasSeriesSemanais?: Record<string, unknown> }) => {
            const metas = c.metasSeriesSemanais ?? {}
            for (const [grupo, meta] of Object.entries(metas))
              if (typeof meta === 'number') metas[grupo] = { min: meta, max: meta }
            c.metasSeriesSemanais = metas
          }),
      )
    // Sem servidor (ADR-0062): a fila de envio deixa de existir.
    this.version(8).stores({ filaSync: null })
    // Aeróbicos (ADR-0068). Todo exercício já gravado é de musculação.
    this.version(9)
      .stores({
        aerobicosExecutados:
          'id, updatedAt, sessaoId, exercicioSessaoId, [exercicioId+concluidaEm]',
      })
      .upgrade((tx) =>
        tx
          .table('exercicios')
          .toCollection()
          .modify((e: { aerobico?: string | null }) => {
            if (e.aerobico === undefined) e.aerobico = null
          }),
      )
    // Semanas que se repetem (ADR-0069). Não muda índices; os programas que existem continuam repetindo todas.
    this.version(10)
      .stores({})
      .upgrade((tx) =>
        tx
          .table('programas')
          .toCollection()
          .modify((p: { repetirDesde?: number }) => {
            if (p.repetirDesde === undefined) p.repetirDesde = 0
          }),
      )
    // Aeróbico na ficha (ADR-0070). Não muda índices; o que já existe não tem meta.
    this.version(11)
      .stores({})
      .upgrade(async (tx) => {
        for (const tabela of ['exerciciosPrescritos', 'exerciciosSessao'])
          await tx
            .table(tabela)
            .toCollection()
            .modify((e: { metaAerobica?: unknown }) => {
              if (e.metaAerobica === undefined) e.metaAerobica = null
            })
      })
  }
}

export const banco = new BancoGymBro()
