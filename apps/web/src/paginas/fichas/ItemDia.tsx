import { rotuloCurtoDiaSemana, rotuloDiaSemana, type DiaTreino } from '@gymbro/shared'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '../../ui/cx'
import { IconeAvancar } from '../../ui/icones'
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
  const classe =
    'flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left active:bg-superficie-alta'
  const conteudo = (
    <>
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
      {selo}
      <IconeAvancar aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
    </>
  )
  return (
    <li>
      {para !== undefined ? (
        <Link to={para} className={classe}>
          {conteudo}
        </Link>
      ) : (
        <button type="button" onClick={onAbrir} className={classe}>
          {conteudo}
        </button>
      )}
    </li>
  )
}
