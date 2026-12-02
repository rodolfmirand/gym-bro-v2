import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from '../cx'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  ativo?: boolean
}

/** Chip de filtro: alterna ligado/desligado; ligado fica em ouro. */
export function Chip({ ativo, className, type = 'button', children, ...resto }: Props) {
  return (
    <button
      type={type}
      aria-pressed={ativo}
      className={cx(
        'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors',
        ativo
          ? 'bg-ouro text-fundo active:bg-ouro-pressionado'
          : 'border border-borda bg-superficie text-texto active:bg-superficie-alta',
        className,
      )}
      {...resto}
    >
      {children}
    </button>
  )
}

/** Etiqueta só de leitura (músculos, equipamento), no mesmo formato do chip. */
export function Etiqueta({ destaque, children }: { destaque?: boolean; children: ReactNode }) {
  return (
    <span
      className={cx(
        'inline-flex min-h-8 items-center rounded-full px-3 text-sm',
        destaque ? 'bg-ouro/15 font-medium text-ouro' : 'bg-superficie-alta text-texto',
      )}
    >
      {children}
    </span>
  )
}
