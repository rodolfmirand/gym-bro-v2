// Peças comuns dos gráficos da aba Progresso (ADR-0048): cores dos tokens, eixos discretos, dica do toque e a
// tabela para leitores de tela.
import type { ReactNode } from 'react'
import { formatarNumero } from '../../ui/formato'

/** Cores dos tokens do tema (ADR-0010); o SVG aceita `var()` nos atributos de apresentação. */
export const cor = {
  serie: 'var(--color-ouro)',
  superficie: 'var(--color-superficie)',
  grade: 'var(--color-borda)',
  texto2: 'var(--color-texto-2)',
}

/** Eixo discreto: texto secundário, sem traços, números alinhados. */
export const eixo = {
  tick: { fill: cor.texto2, fontSize: 12, style: { fontVariantNumeric: 'tabular-nums' } },
  tickLine: false,
  axisLine: false,
} as const

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
/** "12/11". */
export const dataCurta = (instante: number) => formatoData.format(instante)

/** "1.000", "12 mil": por extenso abaixo de 10.000, compacto a partir daí. */
export function numeroEixo(valor: number): string {
  if (Math.abs(valor) < 10000) return formatarNumero(valor, 0)
  return `${formatarNumero(valor / 1000, 0)} mil`
}

/** Caixa da dica que aparece ao tocar num ponto ou numa barra. */
export function Dica({ linhas }: { linhas: ReactNode[] }) {
  return (
    <div className="numeros rounded-xl border border-borda bg-superficie-alta px-3 py-2 text-sm shadow-lg">
      {linhas.map((l, i) => (
        <p key={i} className={i === 0 ? 'text-texto-2' : 'font-semibold text-texto'}>
          {l}
        </p>
      ))}
    </div>
  )
}

/** Os valores do gráfico numa tabela escondida na tela, para leitores de tela (ADR-0048). */
export function TabelaOculta({
  titulo,
  colunas,
  linhas,
}: {
  titulo: string
  colunas: string[]
  linhas: string[][]
}) {
  return (
    <table className="sr-only">
      <caption>{titulo}</caption>
      <thead>
        <tr>
          {colunas.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {linhas.map((l, i) => (
          <tr key={i}>
            {l.map((c, j) => (
              <td key={j}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
