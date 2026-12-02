import { useId } from 'react'
import { cx } from '../cx'

type Props = {
  rotulo: string
  descricao?: string
  ligado: boolean
  onChange: (ligado: boolean) => void
}

/** Interruptor liga/desliga com rótulo; a linha inteira é a área de toque (mín. 48 px). */
export function Interruptor({ rotulo, descricao, ligado, onChange }: Props) {
  const id = useId()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-describedby={descricao ? id : undefined}
      onClick={() => onChange(!ligado)}
      className="flex min-h-12 w-full items-center gap-3 rounded-xl text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{rotulo}</span>
        {descricao && (
          <span id={id} className="block text-sm text-texto-2">
            {descricao}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={cx(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors',
          ligado ? 'bg-ouro' : 'bg-superficie-alta ring-1 ring-borda ring-inset',
        )}
      >
        <span
          className={cx(
            'absolute top-1 size-5 rounded-full transition-all',
            ligado ? 'left-6 bg-fundo' : 'left-1 bg-texto-2',
          )}
        />
      </span>
    </button>
  )
}
