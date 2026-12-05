import { useState } from 'react'
import { Botao } from '../../ui/componentes/Botao'

/** Campo de nota com "Salvar" (ADR-0039). O texto só é gravado ao salvar. */
export function EditorNota({
  id,
  rotulo,
  inicial,
  max = 500,
  onSalvar,
}: {
  id: string
  rotulo: string
  inicial: string
  max?: number
  onSalvar: (texto: string) => void
}) {
  const [texto, setTexto] = useState(inicial)
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="font-semibold">
        {rotulo}
      </label>
      <textarea
        id={id}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={max}
        rows={3}
        placeholder="Ex.: pegada mais aberta, dor no ombro, subir a carga…"
        className="w-full rounded-xl border border-borda bg-superficie px-4 py-3 text-base placeholder:text-texto-2 focus:border-ouro focus:outline-none"
      />
      <Botao larguraTotal onClick={() => onSalvar(texto)}>
        Salvar
      </Botao>
    </div>
  )
}
