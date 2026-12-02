import type { ReactNode } from 'react'

type Props = {
  titulo: string
  acao?: ReactNode
  voltar?: ReactNode
  children: ReactNode
}

export function Pagina({ titulo, acao, voltar, children }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-h-12 items-center gap-2">
        {voltar}
        <h1 className="flex-1 text-2xl font-bold tracking-tight">{titulo}</h1>
        {acao}
      </div>
      {children}
    </div>
  )
}
