import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { formatarDistancia } from '../dados/aerobico'
import {
  semanasDoMes,
  useHistoricoDoMes,
  useUltimosTreinos,
  type ItemHistorico,
  type MarcaDia,
} from '../dados/historico'
import { formatarDuracao } from '../dados/resumo'
import { Pagina } from '../layout/Pagina'
import { BotaoIcone } from '../ui/componentes/BotaoIcone'
import { Botao } from '../ui/componentes/Botao'
import { Card } from '../ui/componentes/Card'
import { classeLinha, classeLista, Selo, Seta, TituloSecao } from '../ui/componentes/Lista'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { cx } from '../ui/cx'
import { formatarNumero } from '../ui/formato'
import {
  IconeAvancar,
  IconeFechar,
  IconeHistorico,
  IconeHistoricoAtivo,
  IconeVoltar,
} from '../ui/icones'
import { plural } from './fichas/caminhos'

const formatoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
const formatoDia = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const formatoSemana = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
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

/** Quantos treinos a lista carrega de cada vez (ADR-0057). */
const TAMANHO_PAGINA = 30

/**
 * Aba Histórico (S4.4, ADR-0047, ADR-0057): os últimos treinos, do mais recente ao mais antigo, agrupados por mês.
 * O calendário fica recolhido atrás de um botão; aberto, a lista mostra o mês dele, e tocar num dia filtra. O
 * calendário, o mês e o dia ficam no endereço, para o voltar do detalhe.
 */
export function Historico() {
  const [parametros, setParametros] = useSearchParams()
  const calendarioAberto = parametros.get('calendario') === '1'
  const [limite, setLimite] = useState(TAMANHO_PAGINA)
  const ultimos = useUltimosTreinos(limite)

  const alternarCalendario = () =>
    setParametros(calendarioAberto ? {} : { calendario: '1' }, { replace: true })

  if (ultimos === undefined) return <Pagina titulo="Histórico">{null}</Pagina>
  if (ultimos.itens.length === 0)
    return (
      <Pagina titulo="Histórico">
        <EstadoVazio
          icone={IconeHistorico}
          titulo="Nenhum treino registrado"
          texto="Seus treinos finalizados aparecem aqui, do mais recente para o mais antigo."
        />
      </Pagina>
    )

  return (
    <Pagina
      titulo="Histórico"
      acao={
        <BotaoIcone
          icone={calendarioAberto ? IconeHistoricoAtivo : IconeHistorico}
          rotulo={calendarioAberto ? 'Fechar o calendário' : 'Abrir o calendário'}
          destaque={calendarioAberto}
          aria-expanded={calendarioAberto}
          onClick={alternarCalendario}
        />
      }
    >
      {calendarioAberto ? (
        <HistoricoDoMes />
      ) : (
        <>
          <ListaPorMes itens={ultimos.itens} />
          {ultimos.haMais && (
            <Botao
              variante="fantasma"
              larguraTotal
              onClick={() => setLimite((l) => l + TAMANHO_PAGINA)}
            >
              Mostrar mais
            </Botao>
          )}
        </>
      )}
    </Pagina>
  )
}

/** Calendário aberto (ADR-0047): o mês com as marcas e a lista só dele; tocar num dia filtra a lista. */
function HistoricoDoMes() {
  const [parametros, setParametros] = useSearchParams()
  const hoje = new Date()
  const { ano, mes } = lerMes(parametros.get('mes'), hoje)
  const diaSelecionado = Number(parametros.get('dia')) || null
  const dados = useHistoricoDoMes(ano, mes)
  const ehMesAtual = ano === hoje.getFullYear() && mes === hoje.getMonth()

  function irPara(novoAno: number, novoMes: number, dia: number | null = null) {
    const p = new URLSearchParams({ calendario: '1' })
    const data = new Date(novoAno, novoMes, 1)
    p.set('mes', `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`)
    if (dia) p.set('dia', String(dia))
    setParametros(p, { replace: true })
  }

  if (dados === undefined) return null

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
    <>
      <Card className="p-3">
        <header className="mb-2 flex items-center gap-1">
          <BotaoIcone
            icone={IconeVoltar}
            rotulo="Mês anterior"
            onClick={() => irPara(ano, mes - 1)}
          />
          <h2 className="flex-1 text-center font-semibold first-letter:uppercase">
            {formatoMes.format(new Date(ano, mes, 1))}
          </h2>
          <BotaoIcone
            icone={IconeAvancar}
            rotulo="Próximo mês"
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
            onClick={() => irPara(ano, mes)}
          />
        </div>
      )}

      {itens.length === 0 ? (
        <p className="py-6 text-center text-texto-2">Nenhum treino neste mês.</p>
      ) : (
        <ListaPorMes itens={itens} />
      )}
    </>
  )
}

/** Treinos agrupados por mês, cada mês com o título de seção (ADR-0056). */
function ListaPorMes({ itens }: { itens: ItemHistorico[] }) {
  const navegar = useNavigate()
  const grupos: { chave: string; titulo: string; itens: ItemHistorico[] }[] = []
  for (const item of itens) {
    const data = new Date(item.sessao.iniciadaEm)
    const chave = `${data.getFullYear()}-${data.getMonth()}`
    const ultimo = grupos.at(-1)
    if (ultimo?.chave === chave) ultimo.itens.push(item)
    else grupos.push({ chave, titulo: formatoMes.format(data), itens: [item] })
  }

  return grupos.map((g) => (
    <section key={g.chave} aria-labelledby={`mes-${g.chave}`} className="flex flex-col gap-1">
      <TituloSecao id={`mes-${g.chave}`}>{g.titulo}</TituloSecao>
      <ol className={classeLista}>
        {g.itens.map((item) => (
          <li key={item.sessao.id}>
            <LinhaSessao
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
    </section>
  ))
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

/** Linha de um treino: dia à esquerda, nome com os selos e, abaixo, o programa e os números (ADR-0057). */
function LinhaSessao({ item, onAbrir }: { item: ItemHistorico; onAbrir: () => void }) {
  const { sessao, titulo, programa, numeros } = item
  const data = new Date(sessao.iniciadaEm)
  const detalhes = [
    programa,
    numeros && formatarDuracao(numeros.duracaoMs),
    // Treino só de aeróbico não mostra "0 séries · 0 kg" (ADR-0068).
    numeros &&
      (numeros.series > 0 || !numeros.aerobicos) &&
      plural(numeros.series, 'série', 'séries'),
    numeros && (numeros.series > 0 || !numeros.aerobicos) && kg(numeros.tonelagemKg),
    numeros?.aerobicos &&
      (numeros.aerobicos.distanciaMetros > 0
        ? formatarDistancia(numeros.aerobicos.distanciaMetros)
        : numeros.series > 0 && 'aeróbico'),
  ].filter(Boolean)
  return (
    <button type="button" onClick={onAbrir} className={classeLinha}>
      <span
        className={cx(
          'flex w-10 shrink-0 flex-col items-center leading-tight',
          sessao.pulada ? 'text-texto-2' : 'text-ouro',
        )}
      >
        <span className="text-[0.6875rem] font-semibold tracking-wider uppercase">
          {formatoSemana.format(data).replace('.', '')}
        </span>
        <span className="numeros text-lg font-semibold">{data.getDate()}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className={cx('truncate font-medium', sessao.pulada && 'text-texto-2')}>
            {titulo}
          </span>
          {sessao.terminadaEm === null && <Selo>Em andamento</Selo>}
          {sessao.pulada && <Selo tom="neutro">Pulado</Selo>}
          {sessao.deload && !sessao.pulada && <Selo>Deload</Selo>}
        </span>
        {detalhes.length > 0 && (
          <span className="numeros block truncate text-sm text-texto-2">
            {detalhes.join(' · ')}
          </span>
        )}
      </span>
      <Seta />
    </button>
  )
}
