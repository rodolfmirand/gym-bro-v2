import { useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { textoSerieFeita } from '../../dados/execucao'
import {
  PERIODOS,
  useE1rmDoExercicio,
  useExerciciosComHistorico,
  type Periodo,
} from '../../dados/progresso'
import { Card } from '../../ui/componentes/Card'
import { Chip } from '../../ui/componentes/Chip'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { formatarNumero } from '../../ui/formato'
import { normalizar } from '../exercicios/busca'
import { cor, dataCurta, Dica, eixo, TabelaOculta } from './grafico'

/** Os três levantamentos principais, com chip próprio (ADR-0048). */
export const PRINCIPAIS = [
  { id: 'bib:agachamento', rotulo: 'Agachamento' },
  { id: 'bib:supino-reto', rotulo: 'Supino' },
  { id: 'bib:levantamento-terra', rotulo: 'Terra' },
]

const kg = (valor: number, casas = 1) => `${formatarNumero(valor, casas)} kg`

/** Limites do eixo y em múltiplos de 5, com folga, para a linha não encostar nas bordas. */
function dominio(valores: number[]): [number, number] {
  const min = Math.min(...valores)
  const max = Math.max(...valores)
  return [Math.max(0, Math.floor((min - 2.5) / 5) * 5), Math.ceil((max + 2.5) / 5) * 5]
}

/**
 * e1RM por sessão de um exercício no período (S4.5, ADR-0048): chips dos três levantamentos e "Outro", o e1RM
 * atual com a variação, e a linha com um ponto por sessão.
 */
export function CardE1rm({
  exercicioId,
  periodo,
  onEscolher,
}: {
  exercicioId: string
  periodo: Periodo
  onEscolher: (id: string) => void
}) {
  const dados = useE1rmDoExercicio(exercicioId, periodo)
  const [escolhendo, setEscolhendo] = useState(false)
  const principal = PRINCIPAIS.some((p) => p.id === exercicioId)
  const textoPeriodo = PERIODOS.find((p) => p.id === periodo)?.texto ?? ''

  const pontos = dados?.pontos ?? []
  const nome = dados?.exercicio?.nome ?? 'Exercício'
  const variacao =
    dados?.variacaoKg == null
      ? null
      : `${dados.variacaoKg >= 0 ? '+' : '−'}${kg(Math.abs(dados.variacaoKg))} ${textoPeriodo}`

  return (
    <Card titulo="e1RM">
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {PRINCIPAIS.map((p) => (
          <Chip key={p.id} ativo={p.id === exercicioId} onClick={() => onEscolher(p.id)}>
            {p.rotulo}
          </Chip>
        ))}
        <Chip ativo={!principal} onClick={() => setEscolhendo(true)}>
          {principal ? 'Outro' : nome}
        </Chip>
      </div>

      {dados && (
        <div className="mb-2">
          <p className="text-3xl font-bold tracking-tight">
            {dados.atualKg === null ? '—' : kg(dados.atualKg)}
          </p>
          <p className="text-sm text-texto-2">
            {principal ? `${nome} · ` : ''}e1RM atual{variacao && ` · ${variacao}`}
          </p>
        </div>
      )}

      {dados && pontos.length === 0 ? (
        <p className="py-8 text-center text-sm text-texto-2">
          Sem e1RM no período. Ele vem das séries de 1 a 10 reps com carga.
        </p>
      ) : (
        dados && (
          <>
            <div aria-hidden className="-mx-2 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={pontos} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke={cor.grade} />
                  <XAxis
                    dataKey="data"
                    type="number"
                    scale="time"
                    domain={['dataMin', 'dataMax']}
                    padding={{ left: 12, right: 12 }}
                    tickFormatter={dataCurta}
                    minTickGap={28}
                    {...eixo}
                  />
                  <YAxis
                    width={40}
                    domain={dominio(pontos.map((p) => p.e1rmKg))}
                    tickFormatter={(v: number) => formatarNumero(v, 0)}
                    {...eixo}
                  />
                  <Tooltip
                    cursor={{ stroke: cor.texto2, strokeWidth: 1 }}
                    content={({ active, payload }) => {
                      const p = active ? payload?.[0]?.payload : undefined
                      if (!p) return null
                      return (
                        <Dica
                          linhas={[
                            dataCurta(p.data),
                            kg(p.e1rmKg),
                            <span key="s" className="font-normal text-texto-2">
                              {textoSerieFeita(p.serie)}
                            </span>,
                          ]}
                        />
                      )
                    }}
                  />
                  <Line
                    dataKey="e1rmKg"
                    type="linear"
                    stroke={cor.serie}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    dot={{ r: 4, fill: cor.serie, stroke: cor.superficie, strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: cor.serie, stroke: cor.superficie, strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <TabelaOculta
              titulo={`e1RM de ${nome} por sessão`}
              colunas={['Data', 'e1RM', 'Série']}
              linhas={pontos.map((p) => [
                dataCurta(p.data),
                kg(p.e1rmKg),
                textoSerieFeita(p.serie),
              ])}
            />
          </>
        )
      )}

      <FolhaInferior
        aberta={escolhendo}
        onFechar={() => setEscolhendo(false)}
        titulo="Escolher exercício"
      >
        {escolhendo && (
          <ListaComHistorico
            onEscolher={(id) => {
              setEscolhendo(false)
              onEscolher(id)
            }}
          />
        )}
      </FolhaInferior>
    </Card>
  )
}

/** Exercícios com histórico, com busca por nome. */
function ListaComHistorico({ onEscolher }: { onEscolher: (id: string) => void }) {
  const exercicios = useExerciciosComHistorico()
  const [texto, setTexto] = useState('')
  if (!exercicios) return null
  const palavras = normalizar(texto).split(/\s+/).filter(Boolean)
  const visiveis = exercicios.filter((e) => palavras.every((p) => normalizar(e.nome).includes(p)))
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="busca-progresso" className="sr-only">
        Buscar exercício
      </label>
      <input
        id="busca-progresso"
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Buscar exercício"
        className="min-h-12 w-full rounded-xl bg-superficie px-4 text-base placeholder:text-texto-2/70 focus:ring-1 focus:ring-ouro/60 focus:outline-none"
      />
      {visiveis.length === 0 ? (
        <p className="py-4 text-center text-sm text-texto-2">
          {exercicios.length === 0 ? 'Nenhum exercício com treino ainda.' : 'Nada encontrado.'}
        </p>
      ) : (
        <ul className="-mx-4 max-h-[50vh] divide-y divide-borda overflow-y-auto">
          {visiveis.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => onEscolher(e.id)}
                className="flex min-h-12 w-full items-center px-4 text-left active:bg-superficie-alta"
              >
                <span className="min-w-0 py-2">{e.nome}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
