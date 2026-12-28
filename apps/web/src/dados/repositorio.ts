// Camada de escrita e leitura do banco local (S1.2). Toda escrita valida o registro e atualiza
// `updatedAt` (ADR-0005).
import { novoId, type CamposRegistro } from '@gymbro/shared'
import {
  banco as bancoPadrao,
  esquemas,
  type BancoGymBro,
  type NomeTabela,
  type RegistroDe,
} from './banco'

/** Dados de um registro sem os campos de controle (o repositório preenche). */
export type NovoRegistro<T extends NomeTabela> = Omit<RegistroDe<T>, keyof CamposRegistro> & {
  /** Id fixo (biblioteca `bib:<slug>`, configurações); sem ele, gera um UUID v7. */
  id?: string
}

export type Mudancas<T extends NomeTabela> = Partial<Omit<RegistroDe<T>, keyof CamposRegistro>>

const CHAVE_APARELHO = 'deviceId'

export function criarRepositorio(
  banco: BancoGymBro = bancoPadrao,
  relogio: () => number = Date.now,
) {
  let aparelhoEmCache: string | null = null

  /** Id deste aparelho, criado na primeira escrita e guardado no próprio banco. */
  async function idAparelho(): Promise<string> {
    if (aparelhoEmCache) return aparelhoEmCache
    const salvo = await banco.meta.get(CHAVE_APARELHO)
    if (typeof salvo?.valor === 'string') return (aparelhoEmCache = salvo.valor)
    const novo = novoId()
    await banco.meta.put({ chave: CHAVE_APARELHO, valor: novo })
    return (aparelhoEmCache = novo)
  }

  function validar<T extends NomeTabela>(tabela: T, registro: unknown): RegistroDe<T> {
    const resultado = esquemas[tabela].safeParse(registro)
    if (!resultado.success) {
      const detalhe = resultado.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ')
      throw new Error(`Registro inválido em ${tabela}: ${detalhe}`)
    }
    return resultado.data as RegistroDe<T>
  }

  async function gravar<T extends NomeTabela>(tabela: T, registro: RegistroDe<T>) {
    await banco.table(tabela).put(registro)
  }

  return {
    idAparelho,

    async criar<T extends NomeTabela>(tabela: T, dados: NovoRegistro<T>): Promise<RegistroDe<T>> {
      const agora = relogio()
      const registro = validar(tabela, {
        ...dados,
        id: dados.id ?? novoId(agora),
        createdAt: agora,
        updatedAt: agora,
        deletedAt: null,
        deviceId: await idAparelho(),
      })
      await gravar(tabela, registro)
      return registro
    },

    async editar<T extends NomeTabela>(
      tabela: T,
      id: string,
      mudancas: Mudancas<T>,
    ): Promise<RegistroDe<T>> {
      const atual = (await banco.table(tabela).get(id)) as RegistroDe<T> | undefined
      if (!atual || atual.deletedAt !== null) throw new Error(`${tabela}/${id} não encontrado`)
      const registro = validar(tabela, {
        ...atual,
        ...mudancas,
        id: atual.id,
        createdAt: atual.createdAt,
        // Nunca volta no tempo, mesmo se o relógio do aparelho atrasar.
        updatedAt: Math.max(relogio(), atual.updatedAt + 1),
        deviceId: await idAparelho(),
      })
      await gravar(tabela, registro)
      return registro
    },

    /** Exclusão lógica: o registro fica com `deletedAt` (ADR-0005). */
    async excluir<T extends NomeTabela>(tabela: T, id: string): Promise<void> {
      const atual = (await banco.table(tabela).get(id)) as RegistroDe<T> | undefined
      if (!atual || atual.deletedAt !== null) return
      const agora = Math.max(relogio(), atual.updatedAt + 1)
      await gravar(tabela, {
        ...atual,
        deletedAt: agora,
        updatedAt: agora,
        deviceId: await idAparelho(),
      })
    },

    async obter<T extends NomeTabela>(tabela: T, id: string): Promise<RegistroDe<T> | undefined> {
      const registro = (await banco.table(tabela).get(id)) as RegistroDe<T> | undefined
      return registro && registro.deletedAt === null ? registro : undefined
    },

    /** Registros não excluídos da tabela. */
    async listar<T extends NomeTabela>(tabela: T): Promise<RegistroDe<T>[]> {
      const todos = (await banco.table(tabela).toArray()) as RegistroDe<T>[]
      return todos.filter((r) => r.deletedAt === null)
    },
  }
}

export type Repositorio = ReturnType<typeof criarRepositorio>

export const repositorio = criarRepositorio()
