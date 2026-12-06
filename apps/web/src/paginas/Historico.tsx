import { useNavigate, useSearchParams } from 'react-router'
import {
  semanasDoMes,
  useHistoricoDoMes,
  type ItemHistorico,
  type MarcaDia,
} from '../dados/historico'
import { formatarDuracao } from '../dados/resumo'
import { Pagina } from '../layout/Pagina'
import { BotaoIcone } from '../ui/componentes/BotaoIcone'
import { Card } from '../ui/componentes/Card'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { cx } from '../ui/cx'
import { formatarNumero } from '../ui/formato'
import { IconeAvancar, IconeFechar, IconeHistorico, IconeVoltar } from '../ui/icones'
import { plural } from './fichas/caminhos'

const formatoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
const formatoDia = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const INICIAIS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']

/** "Sex, 4 dez" (sem os pontos das abreviações). */
export const dataCurta = (instante: number) =>
  formatoDia
    .format(instante)
    .replace(/\./g, '')
    .replace(' de ', ' ')
    .replace(/^\w/, (c) => c.toUpperCase())

/** `?mes=2026-11` (mês de 1 a 12) → ano e mês (0 a 11); sem parâmetro ou inválido, o mês atual. */
function lerMes(texto: string | null, hoje: Date): { ano: number; mes: number } {
  const m = texto?.match(/^(\d{4})-(\d{2})$/)
  const atual = { ano: hoje.getFullYear(), mes: hoje.getMonth() }
  if (!m) return atual
  const ano = Number(m[1])
  const mes = Number(m[2]) - 1
  if (mes < 0 || mes > 11) return atual
  // Não passa do mês atual.
  if (ano * 12 + mes > atual.ano * 12 + atual.mes) return atual
  return { ano, mes }
}

/**
 * Aba Histórico (S4.4, ADR-0047): calendário do mês com os dias treinados, de deload e pulados, e a lista das
 * sessões do mês. Tocar num dia filtra a lista. O mês e o dia ficam no endereço, para o voltar do detalhe.
 */
export function Historico() {
  const navegar = useNavigate()
  const [parametros, setParametros] = useSearchParams()
  const hoje = new Date()
  const { ano, mes } = lerMes(parametros.get('mes'), hoje)
  const diaSelecionado = Number(parametros.get('dia')) || null
  const dados = useHistoricoDoMes(ano, mes)
  const ehMesAtual = ano === hoje.getFullYear() && mes === hoje.getMonth()

  function irPara(novoAno: number, novoMes: number, dia: number | null = null) {
    const p = new URLSearchParams()
    const data = new Date(novoAno, novoMes, 1)
    p.set('mes', `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`)
    if (dia) p.set('dia', String(dia))
    setParametros(p, { replace: true })
  }

  if (dados === undefined) return <Pagina titulo="Histórico">{null}</Pagina>
  if (!dados.algumaVez)
    return (
      <Pagina titulo="Histórico">
        <EstadoVazio
          icone={IconeHistorico}
          titulo="Nenhum treino registrado"
          texto="Seus treinos finalizados aparecem aqui, organizados no calendário."
        />
      </Pagina>
    )

  const itens = diaSelecionado
    ? dados.itens.filter((x) => new Date(x.sessao.iniciadaEm).getDate() === diaSelecionado)
    : dados.itens
  const treinos = dados.itens.filter((x) => !x.sessao.pulada).length
  const pulados = dados.itens.length - treinos
  const resumoMes = [
    plural(treinos, 'treino', 'treinos'),
    pulados > 0 && plural(pulados, 'pulado', 'pulados'),
  ].filter(Boolean)

  return (
    <Pagina titulo="Histórico">
      <Card className="p-3">
        <header className="mb-2 flex items-center gap-1">
          <BotaoIcone
            icone={IconeVoltar}
            rotulo="Mês anterior"
            fantasma
            onClick={() => irPara(ano, mes - 1)}
          />
          <h2 className="flex-1 text-center font-semibold first-letter:uppercase">
            {formatoMes.format(new Date(ano, mes, 1))}
          </h2>
          <BotaoIcone
            icone={IconeAvancar}
            rotulo="Próximo mês"
            fantasma
            disabled={ehMesAtual}
            onClick={() => irPara(ano, mes + 1)}
          />
        </header>
        <Calendario
          ano={ano}
          mes={mes}
          marcas={dados.marcas}
          hoje={ehMesAtual ? hoje.getDate() : null}
          selecionado={diaSelecionado}
          onSelecionar={(dia) => irPara(ano, mes, dia === diaSelecionado ? null : dia)}
        />
        <Legenda />
        <p className="mt-2 text-center text-sm text-texto-2">{resumoMes.join(' · ')}</p>
      </Card>

      {diaSelecionado && (
        <div className="-mb-2 flex items-center justify-between gap-2">
          <h2 className="font-semibold">
            {dataCurta(new Date(ano, mes, diaSelecionado).getTime())}
          </h2>
          <BotaoIcone
            icone={IconeFechar}
            rotulo="Mostrar o mês todo"
            fantasma
            onClick={() => irPara(ano, mes)}
          />
        </div>
      )}

      {itens.length === 0 ? (
        <p className="py-6 text-center text-texto-2">Nenhum treino neste mês.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {itens.map((item) => (
            <li key={item.sessao.id}>
              <ItemSessao
                item={item}
                onAbrir={() =>
                  navegar(
                    item.sessao.terminadaEm === null
                      ? `/treino/${item.sessao.id}`
                      : `/historico/${item.sessao.id}`,
                  )
                }
              />
            </li>
          ))}
        </ol>
      )}
    </Pagina>
  )
}

const classeMarca: Record<MarcaDia, string> = {
  treino: 'bg-ouro font-bold text-fundo',
  deload: 'border-2 border-ouro font-semibold',
  pulado: 'text-texto-2 line-through',
}
const rotuloMarca: Record<MarcaDia, string> = {
  treino: 'treino',
  deload: 'treino de deload',
  pulado: 'treino pulado',
}

function Calendario({
  ano,
  mes,
  marcas,
  hoje,
  selecionado,
  onSelecionar,
}: {
  ano: number
  mes: number
  marcas: Map<number, MarcaDia>
  hoje: number | null
  selecionado: number | null
  onSelecionar: (dia: number) => void
}) {
  return (
    <table className="numeros w-full table-fixed border-separate border-spacing-y-1 text-center">
      <thead>
        <tr>
          {INICIAIS.map((l, i) => (
            <th key={i} scope="col" className="pb-1 text-xs font-medium text-texto-2">
              {l}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {semanasDoMes(ano, mes).map((semana, i) => (
          <tr key={i}>
            {semana.map((data, j) => {
              if (!data) return <td key={j} />
              const dia = data.getDate()
              const marca = marcas.get(dia)
              const rotulo = [
                dataCurta(data.getTime()),
                marca && rotuloMarca[marca],
                dia === hoje && 'hoje',
              ]
                .filter(Boolean)
                .join(', ')
              return (
                <td key={j}>
                  <button
                    type="button"
                    disabled={!marca}
                    aria-label={rotulo}
                    aria-pressed={marca ? dia === selecionado : undefined}
                    onClick={() => onSelecionar(dia)}
                    className={cx(
                      'mx-auto flex size-11 items-center justify-center rounded-full text-sm',
                      marca ? classeMarca[marca] : 'text-texto',
                      dia === selecionado
                        ? 'outline-2 outline-offset-2 outline-ouro outline-solid'
                        : dia === hoje &&
                            'outline-2 outline-offset-2 outline-texto-2 outline-solid',
                    )}
                  >
                    {dia}
                  </button>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Legenda() {
  return (
    <ul className="mt-2 flex justify-center gap-4 text-xs text-texto-2">
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="size-3 rounded-full bg-ouro" />
        Treino
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="size-3 rounded-full border-2 border-ouro" />
        Deload
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="line-through">
          12
        </span>
        Pulado
      </li>
    </ul>
  )
}

const kg = (valor: number) => `${formatarNumero(Math.round(valor), 0)} kg`

function ItemSessao({ item, onAbrir }: { item: ItemHistorico; onAbrir: () => void }) {
  const { sessao, titulo, programa, numeros } = item
  const selos = [
    sessao.terminadaEm === null && ['Em andamento', 'border border-ouro/60 text-ouro'],
    sessao.pulada && ['Pulado', 'bg-superficie-alta text-texto-2'],
    sessao.deload && !sessao.pulada && ['Deload', 'bg-ouro/15 text-ouro'],
  ].filter((s): s is [string, string] => Array.isArray(s))
  return (
    <button
      type="button"
      onClick={onAbrir}
      className="flex w-full flex-col gap-0.5 rounded-2xl border border-borda bg-superficie p-3 text-left active:bg-superficie-alta"
    >
      <span className="flex items-center gap-2 text-sm text-texto-2">
        <span className="flex-1">{dataCurta(sessao.iniciadaEm)}</span>
        {selos.map(([texto, classe]) => (
          <span
            key={texto}
            className={cx('shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium', classe)}
          >
            {texto}
          </span>
        ))}
      </span>
      <span className={cx('font-semibold', sessao.pulada && 'text-texto-2')}>
        {titulo}
        {programa && <span className="font-normal text-texto-2"> · {programa}</span>}
      </span>
      {numeros && (
        <span className="numeros text-sm text-texto-2">
          {formatarDuracao(numeros.duracaoMs)} · {plural(numeros.series, 'série', 'séries')} ·{' '}
          {kg(numeros.tonelagemKg)}
        </span>
      )}
    </button>
  )
}
