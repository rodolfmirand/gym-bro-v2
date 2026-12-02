import type { Equipamento } from '@gymbro/shared'
import type { ComponentType, SVGProps } from 'react'
import { cx } from './cx'
import {
  IconeEquipBarra,
  IconeEquipElastico,
  IconeEquipHalteres,
  IconeEquipKettlebell,
  IconeEquipMaquina,
  IconeEquipOutro,
  IconeEquipPesoCorporal,
  IconeEquipPolia,
  IconeEquipSmith,
} from './icones'

const icones: Record<Equipamento, ComponentType<SVGProps<SVGSVGElement>>> = {
  barra: IconeEquipBarra,
  // Não há ícone de barra W; usa o da barra reta (o nome aparece ao lado).
  barra_ez: IconeEquipBarra,
  halteres: IconeEquipHalteres,
  kettlebell: IconeEquipKettlebell,
  maquina: IconeEquipMaquina,
  polia: IconeEquipPolia,
  smith: IconeEquipSmith,
  peso_corporal: IconeEquipPesoCorporal,
  elastico: IconeEquipElastico,
  outro: IconeEquipOutro,
}

type Props = {
  equipamento: Equipamento
  tamanho?: number
  className?: string
}

/** Ícone do equipamento (ADR-0026). Decorativo: o nome do equipamento sempre aparece junto. */
export function IconeEquipamento({ equipamento, tamanho = 24, className }: Props) {
  const Icone = icones[equipamento]
  return (
    <Icone aria-hidden width={tamanho} height={tamanho} className={cx('traco-forte', className)} />
  )
}
