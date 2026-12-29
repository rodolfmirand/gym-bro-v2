import type { ButtonHTMLAttributes, ComponentType, SVGProps } from 'react'
import { cx } from '../cx'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icone: ComponentType<SVGProps<SVGSVGElement>>
  /** Obrigatório: o botão só tem ícone, então o rótulo é o que leitores de tela anunciam. */
  rotulo: string
  destaque?: boolean
}

/** Botão só com ícone: ícone de 24 px numa área de toque de 48 px, sem fundo (ADR-0016, ADR-0071). */
export function BotaoIcone({
  icone: Icone,
  rotulo,
  destaque,
  className,
  type = 'button',
  ...resto
}: Props) {
  return (
    <button
      type={type}
      aria-label={rotulo}
      title={rotulo}
      className={cx(
        'inline-flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors',
        'disabled:pointer-events-none disabled:opacity-40',
        destaque
          ? 'bg-ouro text-fundo active:bg-ouro-pressionado'
          : 'text-texto active:bg-superficie-alta',
        className,
      )}
      {...resto}
    >
      <Icone aria-hidden width={24} height={24} />
    </button>
  )
}
