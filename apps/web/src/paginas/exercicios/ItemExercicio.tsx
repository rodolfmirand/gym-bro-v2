import type { Exercicio } from '@gymbro/shared'
import { Link } from 'react-router'
import { IconeEquipamento } from '../../ui/IconeEquipamento'
import { IconeModalidade } from '../../ui/IconeModalidade'
import { IconeExecucao } from '../../ui/icones'
import { imagensExecucao } from '../../ui/imagensExecucao'
import { classeLinha, classeLista, Seta, Selo } from '../../ui/componentes/Lista'
import { caminhoExercicio, descricaoExercicio } from './dados'

type Props = {
  exercicio: Exercicio
  /** Nome do exercício principal, quando este é uma variação. */
  principal?: string
}

/**
 * Linha da lista de exercícios: nome, músculos primários e equipamento (ou a modalidade); abre o detalhe. O ícone
 * dourado à direita marca os que têm animação da execução (ADR-0073).
 */
export function ItemExercicio({ exercicio, principal }: Props) {
  return (
    <li>
      <Link to={caminhoExercicio(exercicio.id)} className={classeLinha}>
        <span className="shrink-0 text-ouro">
          {exercicio.aerobico ? (
            <IconeModalidade modalidade={exercicio.aerobico} tamanho={26} />
          ) : (
            <IconeEquipamento equipamento={exercicio.equipamento} tamanho={26} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium">
            {exercicio.nome}
            {exercicio.origem === 'usuario' && (
              <span className="ml-2 align-middle">
                <Selo>Personalizado</Selo>
              </span>
            )}
          </p>
          <p className="text-sm text-texto-2">{descricaoExercicio(exercicio)}</p>
          {principal && <p className="text-sm text-texto-2">Variação de {principal}</p>}
        </div>
        {imagensExecucao(exercicio.id) && (
          <span className="shrink-0 text-ouro">
            <IconeExecucao aria-hidden width={20} height={20} />
            <span className="sr-only">Com animação da execução</span>
          </span>
        )}
        <Seta />
      </Link>
    </li>
  )
}

type PropsLista = {
  exercicios: Exercicio[]
  /** Todos os exercícios, para achar o nome do principal de cada variação. */
  todos: Exercicio[]
}

/** Lista de exercícios num card, com a contagem em cima. */
export function ListaDeExercicios({ exercicios, todos }: PropsLista) {
  const nomes = new Map(todos.map((e) => [e.id, e.nome]))
  return (
    <section aria-label="Exercícios">
      <p className="mb-2 text-sm text-texto-2" aria-live="polite">
        {exercicios.length} {exercicios.length === 1 ? 'exercício' : 'exercícios'}
      </p>
      <ul className={classeLista}>
        {exercicios.map((e) => (
          <ItemExercicio
            key={e.id}
            exercicio={e}
            principal={e.variacaoDeId ? nomes.get(e.variacaoDeId) : undefined}
          />
        ))}
      </ul>
    </section>
  )
}
