import { use, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../ui/cx'
import { EspacoVoltar, NoPainel } from './espacoVoltar'

type Props = {
  titulo: string
  acao?: ReactNode
  /** Botão de voltar: vai para o canto esquerdo do cabeçalho do app (ADR-0034). */
  voltar?: ReactNode
  /** No PC, ocupa a largura toda em vez da coluna central (ADR-0055). */
  larga?: boolean
  children: ReactNode
}

export function Pagina({ titulo, acao, voltar, larga, children }: Props) {
  const espacoVoltar = use(EspacoVoltar)
  const noPainel = use(NoPainel)
  const Titulo = noPainel ? 'h2' : 'h1'

  return (
    <div
      className={cx(
        'flex flex-col gap-4',
        !noPainel && !larga && 'lg:mx-auto lg:w-full lg:max-w-2xl',
      )}
    >
      {!noPainel && voltar && espacoVoltar && createPortal(voltar, espacoVoltar)}
      <div className="flex min-h-12 items-center gap-2">
        {noPainel && voltar}
        <Titulo
          className={cx(
            'min-w-0 flex-1 font-bold tracking-tight',
            noPainel ? 'text-xl' : 'text-2xl',
          )}
        >
          {titulo}
        </Titulo>
        {acao}
      </div>
      {children}
    </div>
  )
}
