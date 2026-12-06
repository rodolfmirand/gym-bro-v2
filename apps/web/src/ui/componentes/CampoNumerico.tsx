import { useEffect, useId, useState } from 'react'
import { formatarNumero, lerNumero } from '../formato'

type Props = {
  rotulo: string
  valor: number | null
  onChange: (valor: number | null) => void
  unidade?: string
  casas?: number
  placeholder?: string
}

/** Campo numérico com teclado decimal do celular; aceita vírgula ou ponto. */
export function CampoNumerico({ rotulo, valor, onChange, unidade, casas = 2, placeholder }: Props) {
  const id = useId()
  const [texto, setTexto] = useState(valor === null ? '' : formatarNumero(valor, casas))
  const [focado, setFocado] = useState(false)

  // Sincroniza o texto quando o valor muda de fora (ex.: stepper), sem atrapalhar a digitação.
  useEffect(() => {
    if (!focado) setTexto(valor === null ? '' : formatarNumero(valor, casas))
  }, [valor, casas, focado])

  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="text-sm text-texto-2">{rotulo}</span>
      <span className="flex min-h-12 items-center rounded-xl bg-superficie-alta px-4 focus-within:ring-1 focus-within:ring-ouro/60">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          placeholder={placeholder}
          value={texto}
          onFocus={() => setFocado(true)}
          onBlur={() => setFocado(false)}
          onChange={(e) => {
            setTexto(e.target.value)
            onChange(lerNumero(e.target.value))
          }}
          className="numeros w-full bg-transparent text-lg text-texto outline-none placeholder:text-texto-2/60"
        />
        {unidade && <span className="ml-2 text-texto-2">{unidade}</span>}
      </span>
    </label>
  )
}
