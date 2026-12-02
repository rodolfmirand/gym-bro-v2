import type { ComponentType, ReactNode, SVGProps } from 'react'

type Props = {
  icone: ComponentType<SVGProps<SVGSVGElement>>
  titulo: string
  texto: string
  acao?: ReactNode
}

export function EstadoVazio({ icone: Icone, titulo, texto, acao }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-superficie text-ouro">
        <Icone aria-hidden width={32} height={32} />
      </span>
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <p className="max-w-xs text-texto-2">{texto}</p>
      {acao && <div className="mt-2">{acao}</div>}
    </div>
  )
}
