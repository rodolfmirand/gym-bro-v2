import type { ModalidadeAerobica } from '@gymbro/shared'
import type { ComponentType, SVGProps } from 'react'
import {
  IconeAerobico,
  IconeBicicleta,
  IconeCaminhada,
  IconeCorrida,
  IconeEquipElastico,
  IconeEscada,
  IconeNatacao,
  IconeRemo,
} from './icones'

const icones: Record<ModalidadeAerobica, ComponentType<SVGProps<SVGSVGElement>>> = {
  corrida: IconeCorrida,
  caminhada: IconeCaminhada,
  esteira: IconeCorrida,
  bicicleta: IconeBicicleta,
  ciclismo: IconeBicicleta,
  eliptico: IconeAerobico,
  escada: IconeEscada,
  remo: IconeRemo,
  natacao: IconeNatacao,
  // O ícone do equipamento elástico é uma corda de pular (ADR-0026).
  corda: IconeEquipElastico,
  outro: IconeAerobico,
}

/** Ícone da modalidade do aeróbico (ADR-0068). Decorativo: o nome sempre aparece junto. */
export function IconeModalidade({
  modalidade,
  tamanho = 24,
  className,
}: {
  modalidade: ModalidadeAerobica
  tamanho?: number
  className?: string
}) {
  const Icone = icones[modalidade]
  return <Icone aria-hidden width={tamanho} height={tamanho} className={className} />
}
