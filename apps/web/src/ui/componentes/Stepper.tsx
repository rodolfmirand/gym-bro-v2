import { useId, useState } from 'react'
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
  /** Tocar no número abre o teclado numérico para digitar o valor (ADR-0010, ADR-0038). */
  digitavel?: boolean
  /** Texto abaixo do valor (ex.: o total em "kg por lado"). */
  detalhe?: string
  /**
   * Sem valor ainda: mostra "—", e o primeiro toque em + ou − escolhe `valor` sem somar o passo
   * (ex.: o RPE começa no alvo, ADR-0039).
   */
  vazio?: boolean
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
  digitavel,
  detalhe,
  vazio = false,
}: Props) {
  const id = useId()
  // Texto enquanto digita; `null` = mostrando o valor.
  const [digitando, setDigitando] = useState<string | null>(null)
  const confirmarDigitado = () => {
    if (digitando === null) return
    const numero = Number(digitando.replace(',', '.'))
    if (digitando.trim() !== '' && Number.isFinite(numero))
      onChange(Math.min(max, Math.max(min, Math.round(numero * 1000) / 1000)))
    setDigitando(null)
  }
  const ajustar = (delta: number) => {
    if (vazio) return onChange(valor)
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
          disabled={!vazio && valor <= min}
          onClick={() => ajustar(-passo)}
          className="flex size-14 items-center justify-center rounded-xl bg-superficie text-texto active:bg-borda disabled:opacity-30"
        >
          <IconeMenos aria-hidden width={24} height={24} />
        </button>
        {digitavel ? (
          <label className="flex min-w-0 flex-1 flex-col items-center">
            <span className="sr-only">{rotulo}</span>
            <span className="flex items-baseline justify-center">
              <input
                type="text"
                inputMode="decimal"
                enterKeyHint="done"
                value={digitando ?? (vazio ? '' : formatarNumero(valor, casas))}
                placeholder={vazio ? '—' : undefined}
                onFocus={(e) => {
                  setDigitando(vazio ? '' : formatarNumero(valor, casas))
                  e.currentTarget.select()
                }}
                onChange={(e) => setDigitando(e.target.value)}
                onBlur={confirmarDigitado}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
                className="numeros w-24 rounded-lg bg-transparent text-center text-3xl font-bold placeholder:text-texto-2 focus:bg-superficie focus:outline-none"
              />
              {unidade && <span className="text-sm font-medium text-texto-2">{unidade}</span>}
            </span>
            {detalhe && <span className="text-xs text-texto-2">{detalhe}</span>}
          </label>
        ) : (
          <output aria-live="polite" className="numeros flex-1 text-center text-2xl font-bold">
            {vazio ? '—' : formatar ? formatar(valor) : formatarNumero(valor, casas)}
            {unidade && <span className="ml-1 text-base font-medium text-texto-2">{unidade}</span>}
            {detalhe && <span className="block text-xs font-normal text-texto-2">{detalhe}</span>}
          </output>
        )}
        <button
          type="button"
          aria-label={`Aumentar ${rotulo.toLowerCase()}`}
          disabled={!vazio && valor >= max}
          onClick={() => ajustar(passo)}
          className="flex size-14 items-center justify-center rounded-xl bg-superficie text-texto active:bg-borda disabled:opacity-30"
        >
          <IconeMais aria-hidden width={24} height={24} />
        </button>
      </div>
    </div>
  )
}
