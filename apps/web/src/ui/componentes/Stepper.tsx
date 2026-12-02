import { useId } from 'react'
import { formatarNumero } from '../formato'
import { IconeMais, IconeMenos } from '../icones'

type Props = {
  rotulo: string
  valor: number
  onChange: (valor: number) => void
  passo?: number
  min?: number
  max?: number
  unidade?: string
  casas?: number
  /** Texto do valor no lugar do número formatado (ex.: "1 min 30 s"). */
  formatar?: (valor: number) => string
}

/** Stepper +/− grande para carga e reps: botões de 56 px, valor no centro. */
export function Stepper({
  rotulo,
  valor,
  onChange,
  passo = 1,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  unidade,
  casas = 2,
  formatar,
}: Props) {
  const id = useId()
  const ajustar = (delta: number) => {
    // Arredonda para evitar 0,30000000000000004 ao somar passos decimais.
    const novo = Math.round((valor + delta) * 1000) / 1000
    onChange(Math.min(max, Math.max(min, novo)))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span id={id} className="text-sm text-texto-2">
        {rotulo}
      </span>
      <div
        role="group"
        aria-labelledby={id}
        className="flex items-center gap-2 rounded-2xl border border-borda bg-superficie-alta p-1"
      >
        <button
          type="button"
          aria-label={`Diminuir ${rotulo.toLowerCase()}`}
          disabled={valor <= min}
          onClick={() => ajustar(-passo)}
          className="flex size-14 items-center justify-center rounded-xl bg-superficie text-texto active:bg-borda disabled:opacity-30"
        >
          <IconeMenos aria-hidden width={24} height={24} />
        </button>
        <output aria-live="polite" className="numeros flex-1 text-center text-2xl font-bold">
          {formatar ? formatar(valor) : formatarNumero(valor, casas)}
          {unidade && <span className="ml-1 text-base font-medium text-texto-2">{unidade}</span>}
        </output>
        <button
          type="button"
          aria-label={`Aumentar ${rotulo.toLowerCase()}`}
          disabled={valor >= max}
          onClick={() => ajustar(passo)}
          className="flex size-14 items-center justify-center rounded-xl bg-superficie text-texto active:bg-borda disabled:opacity-30"
        >
          <IconeMais aria-hidden width={24} height={24} />
        </button>
      </div>
    </div>
  )
}
