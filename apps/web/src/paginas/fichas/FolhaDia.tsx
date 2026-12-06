import { DiaSemana, rotuloCurtoDiaSemana, rotuloDiaSemana } from '@gymbro/shared'
import { useState, type FormEvent } from 'react'
import { Botao } from '../../ui/componentes/Botao'
import { Chip } from '../../ui/componentes/Chip'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { cx } from '../../ui/cx'

const diasDaSemana = DiaSemana.options

type Props = {
  aberta: boolean
  onFechar: () => void
  titulo: string
  rotuloBotao: string
  inicial: { nome: string; diaSemana: DiaSemana | null }
  /** Dias da semana que já têm treino nesta semana (ficam desativados). */
  usados: ReadonlySet<DiaSemana | null>
  onSalvar: (dados: { nome: string; diaSemana: DiaSemana | null }) => Promise<unknown>
}

/**
 * Nome e dia da semana de um dia de treino, numa folha inferior (S2.1, S2.2). Use com `key` para zerar o
 * formulário a cada abertura.
 */
export function FolhaDia({
  aberta,
  onFechar,
  titulo,
  rotuloBotao,
  inicial,
  usados,
  onSalvar,
}: Props) {
  const [nome, setNome] = useState(inicial.nome)
  const [diaSemana, setDiaSemana] = useState<DiaSemana | null>(inicial.diaSemana)
  const [erro, setErro] = useState<string | null>(null)

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    if (!nome.trim()) {
      setErro('Dê um nome ao dia.')
      return
    }
    try {
      await onSalvar({ nome, diaSemana })
      onFechar()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  return (
    <FolhaInferior aberta={aberta} onFechar={onFechar} titulo={titulo}>
      <form onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="nome-dia"
            className="text-xs font-semibold tracking-wider text-texto-2 uppercase"
          >
            Nome
          </label>
          <input
            id="nome-dia"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value)
              setErro(null)
            }}
            onFocus={(e) => e.currentTarget.select()}
            maxLength={80}
            autoComplete="off"
            autoCapitalize="sentences"
            aria-invalid={Boolean(erro)}
            className={cx(
              'h-12 w-full rounded-xl bg-superficie px-4 text-base focus:outline-none',
              erro ? 'ring-1 ring-alerta' : 'focus:ring-1 focus:ring-ouro/60',
            )}
          />
          {erro && (
            <p role="alert" className="text-sm text-alerta">
              {erro}
            </p>
          )}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-semibold">Dia da semana</legend>
          <div className="grid grid-cols-4 gap-2">
            {diasDaSemana.map((d) => {
              const ocupado = usados.has(d)
              return (
                <Chip
                  key={d}
                  ativo={diaSemana === d}
                  disabled={ocupado}
                  onClick={() => setDiaSemana(d)}
                  aria-label={`${rotuloDiaSemana[d]}${ocupado ? ', já tem treino' : ''}`}
                  className="justify-center disabled:opacity-35"
                >
                  {rotuloCurtoDiaSemana[d]}
                </Chip>
              )
            })}
            <Chip
              ativo={diaSemana === null}
              onClick={() => setDiaSemana(null)}
              className="col-span-4 justify-center"
            >
              Sem dia fixo (rodízio)
            </Chip>
          </div>
        </fieldset>

        <Botao type="submit" larguraTotal>
          {rotuloBotao}
        </Botao>
      </form>
    </FolhaInferior>
  )
}

/** Primeiro dia da semana sem treino, para sugerir num dia novo. */
export function primeiroDiaLivre(usados: ReadonlySet<DiaSemana | null>): DiaSemana | null {
  return diasDaSemana.find((d) => !usados.has(d)) ?? null
}
