import { rotuloEquipamento, rotuloGrupoMuscular, type Exercicio } from '@gymbro/shared'
import { Link } from 'react-router'
import { IconeEquipamento } from '../../ui/IconeEquipamento'
import { IconeAvancar } from '../../ui/icones'
import { caminhoExercicio } from './dados'

type Props = {
  exercicio: Exercicio
  /** Nome do exercício principal, quando este é uma variação. */
  principal?: string
}

/** Linha da lista de exercícios: nome, músculos primários e equipamento; abre o detalhe. */
export function ItemExercicio({ exercicio, principal }: Props) {
  const musculos = exercicio.musculosPrimarios.map((m) => rotuloGrupoMuscular[m]).join(', ')
  return (
    <li>
      <Link
        to={caminhoExercicio(exercicio.id)}
        className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-superficie-alta"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-superficie-alta text-ouro">
          <IconeEquipamento equipamento={exercicio.equipamento} tamanho={26} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium">
            {exercicio.nome}
            {exercicio.origem === 'usuario' && (
              <span className="ml-2 inline-block rounded-md bg-ouro/15 px-1.5 py-0.5 align-middle text-xs font-medium text-ouro">
                Personalizado
              </span>
            )}
          </p>
          <p className="text-sm text-texto-2">
            {musculos} · {rotuloEquipamento[exercicio.equipamento]}
          </p>
          {principal && <p className="text-sm text-texto-2">Variação de {principal}</p>}
        </div>
        <IconeAvancar aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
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
      <ul className="divide-y divide-borda overflow-hidden rounded-2xl border border-borda bg-superficie">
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
