import type { ComponentType, SVGProps } from 'react'
import { cx } from '../../ui/cx'

/** Opção de um menu em folha inferior: ícone, rótulo e descrição opcional; alvo de toque de 56 px. */
export function ItemMenu({
  icone: Icone,
  rotulo,
  descricao,
  perigo,
  disabled,
  onClick,
}: {
  icone: ComponentType<SVGProps<SVGSVGElement>>
  rotulo: string
  descricao?: string
  perigo?: boolean
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <li>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={cx(
          'flex min-h-14 w-full items-center gap-4 px-4 py-2 text-left active:bg-superficie-alta disabled:opacity-35',
          perigo ? 'text-alerta' : 'text-texto',
        )}
      >
        <Icone aria-hidden width={22} height={22} className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{rotulo}</span>
          {descricao && <span className="block text-sm text-texto-2">{descricao}</span>}
        </span>
      </button>
    </li>
  )
}
