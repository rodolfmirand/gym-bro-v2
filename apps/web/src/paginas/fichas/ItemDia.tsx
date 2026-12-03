import { rotuloCurtoDiaSemana, rotuloDiaSemana, type DiaTreino } from '@gymbro/shared'
import { Link } from 'react-router'
import { cx } from '../../ui/cx'
import { IconeAvancar } from '../../ui/icones'
import { plural } from './caminhos'

/** Linha de um dia de treino: dia da semana, nome e quantidade de exercícios; abre o editor do dia. */
export function ItemDia({
  dia,
  exercicios,
  para,
}: {
  dia: DiaTreino
  exercicios: number
  para: string
}) {
  return (
    <li>
      <Link
        to={para}
        className="flex min-h-16 items-center gap-3 px-4 py-2 active:bg-superficie-alta"
      >
        <span
          className={cx(
            'flex size-12 shrink-0 items-center justify-center rounded-xl text-sm font-semibold',
            dia.diaSemana ? 'bg-ouro/15 text-ouro' : 'bg-superficie-alta text-texto-2',
          )}
          aria-hidden
        >
          {dia.diaSemana ? rotuloCurtoDiaSemana[dia.diaSemana] : '—'}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{dia.nome}</p>
          <p className="text-sm text-texto-2">
            {dia.diaSemana ? rotuloDiaSemana[dia.diaSemana] : 'Sem dia fixo'} ·{' '}
            {exercicios === 0 ? 'sem exercícios' : plural(exercicios, 'exercício', 'exercícios')}
          </p>
        </div>
        <IconeAvancar aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
      </Link>
    </li>
  )
}
