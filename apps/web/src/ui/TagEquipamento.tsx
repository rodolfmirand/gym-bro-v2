import { rotuloEquipamento, type Equipamento } from '@gymbro/shared'
import { cx } from './cx'
import { IconeEquipamento } from './IconeEquipamento'

type Props = {
  equipamento: Equipamento
  className?: string
}

/** Equipamento como tag discreta (ícone pequeno e nome), ao lado de outra informação principal (ADR-0033). */
export function TagEquipamento({ equipamento, className }: Props) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-md bg-superficie-alta px-1.5 py-0.5 text-xs font-medium text-texto-2',
        className,
      )}
    >
      <IconeEquipamento equipamento={equipamento} tamanho={14} />
      {rotuloEquipamento[equipamento]}
    </span>
  )
}
