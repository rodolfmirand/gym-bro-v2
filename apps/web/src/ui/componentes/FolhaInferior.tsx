import { useEffect, useId, useRef, type ReactNode } from 'react'
import { IconeFechar } from '../icones'
import { BotaoIcone } from './BotaoIcone'

type Props = {
  aberta: boolean
  onFechar: () => void
  titulo: string
  children: ReactNode
}

/**
 * Folha inferior (bottom sheet) sobre `<dialog>` nativo: foco preso, Esc fecha e
 * tocar fora fecha. Fica no alcance do polegar.
 */
export function FolhaInferior({ aberta, onFechar, titulo, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (aberta && !dialogo.open) dialogo.showModal()
    if (!aberta && dialogo.open) dialogo.close()
  }, [aberta])

  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      className="folha-inferior"
      onClose={onFechar}
      onClick={(e) => {
        // Clique no backdrop: o alvo é o próprio <dialog>.
        if (e.target === e.currentTarget) onFechar()
      }}
    >
      <div className="flex flex-col gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto h-1.5 w-10 rounded-full bg-borda lg:hidden" aria-hidden />
        <header className="flex items-center justify-between gap-3">
          <h2 id={idTitulo} className="min-w-0 text-lg font-semibold">
            {titulo}
          </h2>
          <BotaoIcone icone={IconeFechar} rotulo="Fechar" onClick={onFechar} />
        </header>
        {children}
      </div>
    </dialog>
  )
}
