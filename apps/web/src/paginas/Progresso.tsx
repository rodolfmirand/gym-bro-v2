import { inicioDaSemana } from '@gymbro/shared'
import { useSearchParams } from 'react-router'
import { PERIODO_PADRAO, PERIODOS, useTemTreino, type Periodo } from '../dados/progresso'
import { Pagina } from '../layout/Pagina'
import { Chip } from '../ui/componentes/Chip'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { IconeProgresso } from '../ui/icones'
import { CardE1rm, PRINCIPAIS } from './progresso/CardE1rm'
import { CardTonelagem } from './progresso/CardTonelagem'
import { CardVolume } from './progresso/CardVolume'

/** `?semana=2026-11-23` → meia-noite da segunda-feira; sem parâmetro, inválido ou no futuro, a semana atual. */
function lerSemana(texto: string | null): number {
  const atual = inicioDaSemana(Date.now()).getTime()
  const m = texto?.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return atual
  const data = inicioDaSemana(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime())
  return Number.isNaN(data.getTime()) ? atual : Math.min(data.getTime(), atual)
}

const textoData = (instante: number) => {
  const d = new Date(instante)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Aba Progresso (S4.5 e S4.6, ADR-0048 e ADR-0049): filtro de período, e1RM por exercício, tonelagem e séries por
 * grupo muscular contra as metas. O período, o exercício e a semana ficam no endereço.
 */
export function Progresso() {
  const [parametros, setParametros] = useSearchParams()
  const temTreino = useTemTreino()
  const periodoLido = parametros.get('periodo')
  const periodo: Periodo = PERIODOS.some((p) => p.id === periodoLido)
    ? (periodoLido as Periodo)
    : PERIODO_PADRAO
  const exercicioId = parametros.get('exercicio') ?? PRINCIPAIS[0]!.id
  const inicioSemana = lerSemana(parametros.get('semana'))

  const mudar = (chave: string, valor: string) => {
    const p = new URLSearchParams(parametros)
    p.set(chave, valor)
    setParametros(p, { replace: true })
  }

  if (temTreino === undefined) return <Pagina titulo="Progresso">{null}</Pagina>
  if (!temTreino)
    return (
      <Pagina titulo="Progresso">
        <EstadoVazio
          icone={IconeProgresso}
          titulo="Sem dados ainda"
          texto="Recordes, 1RM estimado e volume semanal aparecem aqui depois dos primeiros treinos."
        />
      </Pagina>
    )

  return (
    <Pagina titulo="Progresso">
      <div
        role="group"
        aria-label="Período"
        className="-mx-4 -mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
      >
        {PERIODOS.map((p) => (
          <Chip key={p.id} ativo={p.id === periodo} onClick={() => mudar('periodo', p.id)}>
            {p.rotulo}
          </Chip>
        ))}
      </div>
      <CardE1rm
        exercicioId={exercicioId}
        periodo={periodo}
        onEscolher={(id) => mudar('exercicio', id)}
      />
      <CardTonelagem periodo={periodo} />
      <CardVolume
        inicioSemana={inicioSemana}
        onSemana={(inicio) => mudar('semana', textoData(inicio))}
      />
    </Pagina>
  )
}
