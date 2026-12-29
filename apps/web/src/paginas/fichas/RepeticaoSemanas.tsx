import { primeiraSemanaRepetida, type Programa } from '@gymbro/shared'
import { useState } from 'react'
import { definirRepeticao } from '../../dados/programas'
import { Botao } from '../../ui/componentes/Botao'
import { Chip } from '../../ui/componentes/Chip'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { Seta } from '../../ui/componentes/Lista'

type Props = {
  programa: Programa
  /** Quantas semanas o programa tem. */
  total: number
  onErro: (mensagem: string) => void
}

/** "Todas as semanas", "Semanas 2 a 4", "Semanas 3 e 4" ou "Só a semana 4". */
function rotuloRepeticao(desde: number, total: number): string {
  if (desde === 0) return 'Todas as semanas'
  if (desde === total - 1) return `Só a semana ${total}`
  return `Semanas ${desde + 1} ${desde === total - 2 ? 'e' : 'a'} ${total}`
}

/** Quais semanas se repetem depois da última (ADR-0069). Com uma semana só, apenas avisa que ela se repete. */
export function RepeticaoSemanas({ programa, total, onErro }: Props) {
  const [aberta, setAberta] = useState(false)
  if (total <= 1)
    return (
      <p className="-mt-3 text-sm text-texto-2">
        A semana 1 se repete toda semana, sem precisar adicionar outras.
      </p>
    )
  const atual = primeiraSemanaRepetida(programa.repetirDesde, total)

  async function salvar(desde: number) {
    setAberta(false)
    try {
      await definirRepeticao(programa.id, desde)
    } catch (e) {
      onErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="-mx-4 -my-2 flex min-h-12 items-center gap-2 px-4 text-left transition-colors active:bg-superficie lg:rounded-xl lg:hover:bg-superficie/60"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-medium">Repetição</span>
          <span className="block text-sm text-texto-2">
            {rotuloRepeticao(atual, total)}, sem fim
          </span>
        </span>
        <Seta />
      </button>
      {aberta && (
        <FolhaRepeticao
          total={total}
          inicial={atual}
          onFechar={() => setAberta(false)}
          onSalvar={(desde) => void salvar(desde)}
        />
      )}
    </>
  )
}

function FolhaRepeticao({
  total,
  inicial,
  onFechar,
  onSalvar,
}: {
  total: number
  inicial: number
  onFechar: () => void
  onSalvar: (desde: number) => void
}) {
  const [escolhida, setEscolhida] = useState(inicial)

  return (
    <FolhaInferior aberta onFechar={onFechar} titulo="Quais semanas se repetem?">
      <p className="text-texto-2">
        {escolhida === total - 1
          ? `Depois da semana ${total}, ela se repete até você mudar.`
          : `Depois da semana ${total}, o programa volta para a semana ${escolhida + 1}, até você mudar.`}
      </p>
      <div role="radiogroup" aria-label="Semanas que se repetem" className="flex flex-wrap gap-2">
        {Array.from({ length: total }, (_, desde) => (
          <Chip
            key={desde}
            role="radio"
            aria-pressed={undefined}
            aria-checked={escolhida === desde}
            ativo={escolhida === desde}
            onClick={() => setEscolhida(desde)}
          >
            {rotuloRepeticao(desde, total)}
          </Chip>
        ))}
      </div>
      <Botao larguraTotal onClick={() => onSalvar(escolhida)}>
        Salvar
      </Botao>
    </FolhaInferior>
  )
}
