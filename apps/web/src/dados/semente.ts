// Grava a biblioteca de exercícios no banco local na abertura do app (S1.3, ADR-0023).
import { Exercicio, idBiblioteca } from '@gymbro/shared'
import { banco as bancoPadrao, type BancoGymBro } from './banco'
import { biblioteca, type ItemBiblioteca } from './biblioteca'
import { normalizar } from './texto'

/** Suba este número ao mudar a lista em `biblioteca.ts`, para os aparelhos aplicarem a mudança. */
export const VERSAO_BIBLIOTECA = 4

const CHAVE_VERSAO = 'versaoBiblioteca'

/**
 * Registro do seed. É igual em todo aparelho (mesmo id, `updatedAt` 0, aparelho "biblioteca"); qualquer edição do
 * usuário tem `updatedAt` maior.
 */
export function registroDaBiblioteca(item: ItemBiblioteca): Exercicio {
  return Exercicio.parse({
    id: idBiblioteca(item.slug),
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
    deviceId: 'biblioteca',
    nome: item.nome,
    variacaoDeId: item.variacaoDe ? idBiblioteca(item.variacaoDe) : null,
    aerobico: item.aerobico,
    musculosPrimarios: item.primarios,
    musculosSecundarios: item.secundarios,
    equipamento: item.equipamento,
    modoCargaPadrao: item.modoCarga,
    origem: 'biblioteca',
    arquivado: false,
    notas: '',
  })
}

/**
 * Cria os exercícios que faltam e atualiza os que o usuário nunca editou. Exercício editado, arquivado ou
 * excluído pelo usuário fica como está. Se o usuário já criou um com o mesmo nome, o da biblioteca entra arquivado e
 * o dele continua em uso (ADR-0067). Só roda quando a versão gravada no aparelho é menor que a atual.
 */
export async function semearBiblioteca(banco: BancoGymBro = bancoPadrao): Promise<void> {
  const gravada = await banco.meta.get(CHAVE_VERSAO)
  if (typeof gravada?.valor === 'number' && gravada.valor >= VERSAO_BIBLIOTECA) return

  const registros = biblioteca.map(registroDaBiblioteca)
  await banco.transaction('rw', [banco.exercicios, banco.meta], async () => {
    const atuais = await banco.exercicios.bulkGet(registros.map((r) => r.id))
    const doUsuario = new Set(
      (await banco.exercicios.toArray())
        .filter((e) => e.origem === 'usuario' && e.deletedAt === null && !e.arquivado)
        .map((e) => normalizar(e.nome)),
    )
    const gravar = registros.flatMap((r, i) => {
      const atual = atuais[i]
      if (atual && atual.updatedAt !== 0) return []
      // Quem já está no aparelho continua como está: pode estar em fichas.
      return { ...r, arquivado: atual ? atual.arquivado : doUsuario.has(normalizar(r.nome)) }
    })
    await banco.exercicios.bulkPut(gravar)
    await banco.meta.put({ chave: CHAVE_VERSAO, valor: VERSAO_BIBLIOTECA })
  })
}
