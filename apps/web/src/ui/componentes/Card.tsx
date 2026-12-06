import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../cx'

type Props = HTMLAttributes<HTMLElement> & {
  titulo?: ReactNode
  acao?: ReactNode
}

/** Bloco de conteúdo: só o fundo de superfície, sem borda, com o título no estilo de seção (ADR-0056). */
export function Card({ titulo, acao, className, children, ...resto }: Props) {
  return (
    <section className={cx('rounded-2xl bg-superficie p-4', className)} {...resto}>
      {(titulo || acao) && (
        <header className="mb-3 flex min-h-8 items-center justify-between gap-3">
          {titulo && (
            <h2 className="text-xs font-semibold tracking-wider text-texto-2 uppercase">
              {titulo}
            </h2>
          )}
          {acao}
        </header>
      )}
      {children}
    </section>
  )
}

/** Destaque sem caixa (ADR-0056): um filete ouro à esquerda do conteúdo. */
export function Destaque({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx('border-l-2 border-ouro pl-4', className)}>{children}</section>
}
