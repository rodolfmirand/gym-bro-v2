import {
  GrupoMuscular,
  inicioDaSemana,
  rotuloGrupoMuscular,
  situacaoMeta,
  type MetaSeries,
  type SituacaoMeta,
} from '@gymbro/shared'
import type { ComponentType, SVGProps } from 'react'
import { Link } from 'react-router'
import { useConfiguracoes } from '../../dados/configuracoes'
import { useVolumeDaSemana } from '../../dados/progresso'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { cx } from '../../ui/cx'
import { formatarNumero } from '../../ui/formato'
import {
  IconeAvancar,
  IconeMetaAbaixo,
  IconeMetaAcima,
  IconeMetaDentro,
  IconeVoltar,
} from '../../ui/icones'

const formatoMes = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
const series = (n: number) => formatarNumero(n, 1)

/** "23 a 29 nov", "30 nov a 6 dez". */
function textoSemana(inicio: number): string {
  const a = new Date(inicio)
  const b = new Date(inicio)
  b.setDate(b.getDate() + 6)
  const mes = (d: Date) => formatoMes.format(d).replace('.', '')
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()} a ${b.getDate()} ${mes(b)}`
    : `${a.getDate()} ${mes(a)} a ${b.getDate()} ${mes(b)}`
}

/** Cor e ícone de cada situação (ADR-0049): o texto e o ícone vão junto, nunca a cor sozinha. */
const situacoes: Record<
  SituacaoMeta,
  {
    barra: string
    icone: ComponentType<SVGProps<SVGSVGElement>>
    texto: (n: number, m: MetaSeries) => string
  }
> = {
  abaixo: {
    barra: 'bg-texto-2',
    icone: IconeMetaAbaixo,
    texto: (n, m) => `faltam ${series(m.min - n)}`,
  },
  dentro: { barra: 'bg-sucesso', icone: IconeMetaDentro, texto: () => 'dentro da meta' },
  acima: {
    barra: 'bg-alerta',
    icone: IconeMetaAcima,
    texto: (n, m) => `${series(n - m.max)} acima`,
  },
}

/**
 * Séries por grupo muscular numa semana (S4.5 e S4.6, ADR-0048 e ADR-0049): uma barra por grupo, na ordem do
 * catálogo, com a faixa da meta atrás e a situação (abaixo, dentro, acima) em cor, ícone e texto.
 */
export function CardVolume({
  inicioSemana,
  onSemana,
}: {
  inicioSemana: number
  onSemana: (inicio: number) => void
}) {
  const volume = useVolumeDaSemana(inicioSemana)
  const config = useConfiguracoes()
  const atual = inicioDaSemana(Date.now()).getTime()
  const ehAtual = inicioSemana >= atual
  const metas = config?.metasSeriesSemanais ?? {}
  const temMetas = Object.keys(metas).length > 0

  const mudarSemana = (delta: number) => {
    const d = new Date(inicioSemana)
    d.setDate(d.getDate() + 7 * delta)
    onSemana(d.getTime())
  }

  const linhas = GrupoMuscular.options
    .map((grupo) => ({ grupo, valor: volume?.get(grupo) ?? 0, meta: metas[grupo] }))
    .filter((l) => l.valor > 0 || l.meta)
  const escala = Math.max(10, ...linhas.map((l) => Math.max(l.valor, l.meta?.max ?? 0)))
  const contagem = { abaixo: 0, dentro: 0, acima: 0 }
  for (const l of linhas) if (l.meta) contagem[situacaoMeta(l.valor, l.meta)]++
  const resumo = (['dentro', 'abaixo', 'acima'] as const)
    .filter((s) => contagem[s] > 0)
    .map((s) => `${contagem[s]} ${s}`)
  const pct = (n: number) => `${(Math.min(n, escala) / escala) * 100}%`

  return (
    <Card
      titulo="Séries por grupo muscular"
      acao={
        temMetas && (
          <Link to="/ajustes/metas" className="text-sm font-semibold text-ouro">
            Metas
          </Link>
        )
      }
    >
      <header className="-mt-1 mb-3 flex items-center gap-1">
        <BotaoIcone
          icone={IconeVoltar}
          rotulo="Semana anterior"
          fantasma
          onClick={() => mudarSemana(-1)}
        />
        <div className="flex-1 text-center">
          <p className="font-semibold">{ehAtual ? 'Esta semana' : textoSemana(inicioSemana)}</p>
          <p className="text-xs text-texto-2">
            {ehAtual ? 'semana em andamento' : 'de segunda a domingo'}
          </p>
        </div>
        <BotaoIcone
          icone={IconeAvancar}
          rotulo="Próxima semana"
          fantasma
          disabled={ehAtual}
          onClick={() => mudarSemana(1)}
        />
      </header>

      {resumo.length > 0 && (
        <p className="mb-3 text-center text-sm text-texto-2">{resumo.join(' · ')}</p>
      )}

      {volume && linhas.length === 0 ? (
        <p className="py-6 text-center text-sm text-texto-2">Nenhuma série nesta semana.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {linhas.map(({ grupo, valor, meta }) => {
            const situacao = meta ? situacaoMeta(valor, meta) : null
            const s = situacao ? situacoes[situacao] : null
            const Icone = s?.icone
            return (
              <li key={grupo}>
                <p className="mb-1 flex items-baseline gap-2 text-sm">
                  <span className="flex-1">{rotuloGrupoMuscular[grupo]}</span>
                  <span className="numeros font-semibold">{series(valor)}</span>
                  {meta && (
                    <span className="numeros text-texto-2">
                      / {meta.min === meta.max ? meta.min : `${meta.min}–${meta.max}`}
                    </span>
                  )}
                </p>
                <div className="relative h-5">
                  {meta && (
                    <div
                      aria-hidden
                      className="absolute inset-y-0 rounded-sm border-x-2 border-texto-2/60 bg-texto/10"
                      style={{
                        left: pct(meta.min),
                        width: `calc(${pct(meta.max)} - ${pct(meta.min)})`,
                      }}
                    />
                  )}
                  {valor > 0 && (
                    <div
                      aria-hidden
                      className={cx('absolute inset-y-1 left-0 rounded-r', s ? s.barra : 'bg-ouro')}
                      style={{ width: pct(valor) }}
                    />
                  )}
                </div>
                {meta && s && Icone && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-texto-2">
                    <Icone aria-hidden width={14} height={14} className="shrink-0" />
                    {s.texto(valor, meta)}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {!temMetas && (
        <Link
          to="/ajustes/metas"
          className="mt-4 flex min-h-11 items-center justify-center rounded-xl text-sm font-semibold text-ouro active:bg-superficie-alta"
        >
          Definir metas
        </Link>
      )}
    </Card>
  )
}
