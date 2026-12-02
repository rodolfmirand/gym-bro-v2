import type { ButtonHTMLAttributes, ComponentType, SVGProps } from 'react'
import { cx } from '../cx'

type Variante = 'primario' | 'secundario' | 'perigo' | 'fantasma'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante
  icone?: ComponentType<SVGProps<SVGSVGElement>>
  larguraTotal?: boolean
}

const estilos: Record<Variante, string> = {
  primario: 'bg-ouro text-fundo active:bg-ouro-pressionado',
  secundario: 'bg-superficie-alta text-texto border border-borda active:bg-borda',
  perigo: 'bg-transparent text-alerta border border-alerta/60 active:bg-alerta/10',
  fantasma: 'bg-transparent text-texto active:bg-superficie-alta',
}

/** Botão com altura mínima de 48 px (alvo de toque, ADR-0010). */
export function Botao({
  variante = 'primario',
  icone: Icone,
  larguraTotal,
  className,
  children,
  type = 'button',
  ...resto
}: Props) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold',
        'transition-colors select-none disabled:pointer-events-none disabled:opacity-40',
        estilos[variante],
        larguraTotal && 'w-full',
        className,
      )}
      {...resto}
    >
      {Icone && <Icone aria-hidden width={20} height={20} />}
      {children}
    </button>
  )
}
