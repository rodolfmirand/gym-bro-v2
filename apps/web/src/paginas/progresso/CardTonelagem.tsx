import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useTonelagens, type Periodo } from '../../dados/progresso'
import { Card } from '../../ui/componentes/Card'
import { Chip } from '../../ui/componentes/Chip'
import { formatarNumero } from '../../ui/formato'
import { plural } from '../fichas/caminhos'
import { cor, dataCurta, Dica, eixo, numeroEixo, TabelaOculta } from './grafico'

const kg = (valor: number) => `${formatarNumero(Math.round(valor), 0)} kg`
const SEMANA_MS = 6 * 24 * 60 * 60 * 1000
/** "30/11 a 6/12". */
const textoSemana = (inicio: number) => `${dataCurta(inicio)} a ${dataCurta(inicio + SEMANA_MS)}`

type Barra = { chave: string; x: number; tonelagemKg: number; dica: string[] }

/**
 * Tonelagem no período (S4.5, ADR-0048): barras por semana (com as semanas vazias em zero) ou por sessão, e a
 * média semanal no topo.
 */
export function CardTonelagem({ periodo }: { periodo: Periodo }) {
  const dados = useTonelagens(periodo)
  const [porSessao, setPorSessao] = useState(false)
  if (!dados) return <Card titulo="Tonelagem">{null}</Card>

  const barras: Barra[] = porSessao
    ? dados.porSessao.map((s) => ({
        chave: s.sessaoId,
        x: s.iniciadaEm,
        tonelagemKg: s.tonelagemKg,
        dica: [`${dataCurta(s.iniciadaEm)} · ${s.titulo}`, kg(s.tonelagemKg)],
      }))
    : dados.porSemana.map((s) => ({
        chave: String(s.inicio),
        x: s.inicio,
        tonelagemKg: s.tonelagemKg,
        dica: [textoSemana(s.inicio), kg(s.tonelagemKg), plural(s.treinos, 'treino', 'treinos')],
      }))
  const semanas = dados.porSemana.length
  const media =
    semanas === 0 ? 0 : dados.porSemana.reduce((soma, s) => soma + s.tonelagemKg, 0) / semanas

  return (
    <Card titulo="Tonelagem">
      <div role="group" aria-label="Agrupar por" className="mb-3 flex gap-2">
        <Chip ativo={!porSessao} onClick={() => setPorSessao(false)}>
          Por semana
        </Chip>
        <Chip ativo={porSessao} onClick={() => setPorSessao(true)}>
          Por sessão
        </Chip>
      </div>

      {dados.porSessao.length === 0 ? (
        <p className="py-8 text-center text-sm text-texto-2">Nenhum treino no período.</p>
      ) : (
        <>
          <div className="mb-2">
            <p className="text-3xl font-bold tracking-tight">{kg(media)}</p>
            <p className="text-sm text-texto-2">média por semana</p>
          </div>
          <div aria-hidden className="-mx-2 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barras} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={cor.grade} />
                <XAxis dataKey="x" tickFormatter={dataCurta} minTickGap={20} {...eixo} />
                <YAxis width={48} tickFormatter={numeroEixo} {...eixo} />
                <Tooltip
                  cursor={{ fill: cor.grade, opacity: 0.5 }}
                  content={({ active, payload }) => {
                    const b = active ? (payload?.[0]?.payload as Barra | undefined) : undefined
                    return b ? <Dica linhas={b.dica} /> : null
                  }}
                />
                <Bar
                  dataKey="tonelagemKg"
                  fill={cor.serie}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <TabelaOculta
            titulo={porSessao ? 'Tonelagem por sessão' : 'Tonelagem por semana'}
            colunas={porSessao ? ['Treino', 'Tonelagem'] : ['Semana', 'Tonelagem', 'Treinos']}
            linhas={barras.map((b) => b.dica)}
          />
        </>
      )}
    </Card>
  )
}
