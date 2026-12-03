import { use, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { EspacoVoltar } from './espacoVoltar'

type Props = {
  titulo: string
  acao?: ReactNode
  /** Botão de voltar: vai para o canto esquerdo do cabeçalho do app (ADR-0034). */
  voltar?: ReactNode
  children: ReactNode
}

export function Pagina({ titulo, acao, voltar, children }: Props) {
  const espacoVoltar = use(EspacoVoltar)

  return (
    <div className="flex flex-col gap-4">
      {voltar && espacoVoltar && createPortal(voltar, espacoVoltar)}
      <div className="flex min-h-12 items-center gap-2">
        <h1 className="flex-1 text-2xl font-bold tracking-tight">{titulo}</h1>
        {acao}
      </div>
      {children}
    </div>
  )
}
