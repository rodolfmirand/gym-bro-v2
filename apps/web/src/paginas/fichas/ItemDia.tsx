import { rotuloCurtoDiaSemana, type DiaTreino } from '@gymbro/shared'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '../../ui/cx'
import { classeLinha, Seta } from '../../ui/componentes/Lista'
import { plural } from './caminhos'

/**
 * Linha de um dia de treino: dia da semana, nome e quantidade de exercícios. Com `para`, é um link (ex.: para o
 * editor do dia); com `onAbrir`, um botão (ex.: a folha de começar o treino na aba Treinar). `selo` vai antes da
 * seta (ex.: "Feito" na aba Treinar, ADR-0042).
 */
export function ItemDia({
  dia,
  exercicios,
  selo,
  para,
  onAbrir,
}: {
  dia: DiaTreino
  exercicios: number
  selo?: ReactNode
} & ({ para: string; onAbrir?: never } | { para?: never; onAbrir: () => void })) {
  const conteudo = (
    <>
      {/* Dia da semana como texto, sem quadrado (ADR-0056). */}
      <span
        className={cx(
          'w-9 shrink-0 text-xs font-semibold tracking-wider uppercase',
          dia.diaSemana ? 'text-ouro' : 'text-texto-2',
        )}
      >
        {dia.diaSemana ? rotuloCurtoDiaSemana[dia.diaSemana] : '—'}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{dia.nome}</p>
        <p className="text-sm text-texto-2">
          {exercicios === 0 ? 'sem exercícios' : plural(exercicios, 'exercício', 'exercícios')}
        </p>
      </div>
      {selo}
      <Seta />
    </>
  )
  return (
    <li>
      {para !== undefined ? (
        <Link to={para} className={classeLinha}>
          {conteudo}
        </Link>
      ) : (
        <button type="button" onClick={onAbrir} className={classeLinha}>
          {conteudo}
        </button>
      )}
    </li>
  )
}
