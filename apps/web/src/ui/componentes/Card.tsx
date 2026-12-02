import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../cx'

type Props = HTMLAttributes<HTMLElement> & {
  titulo?: ReactNode
  acao?: ReactNode
}

export function Card({ titulo, acao, className, children, ...resto }: Props) {
  return (
    <section
      className={cx('rounded-2xl border border-borda bg-superficie p-4', className)}
      {...resto}
    >
      {(titulo || acao) && (
        <header className="mb-3 flex min-h-8 items-center justify-between gap-3">
          {titulo && <h2 className="text-base font-semibold">{titulo}</h2>}
          {acao}
        </header>
      )}
      {children}
    </section>
  )
}
