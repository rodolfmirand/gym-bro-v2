import {
  incrementoPadraoKg,
  RegraProgressao,
  type Equipamento,
  type ExercicioPrescrito,
} from '@gymbro/shared'
import type { ReactNode } from 'react'
import { Botao } from '../../ui/componentes/Botao'
import { Card } from '../../ui/componentes/Card'
import { Stepper } from '../../ui/componentes/Stepper'
import { cx } from '../../ui/cx'
import { formatarNumero } from '../../ui/formato'
import { IconeAviso, IconeNaoSelecionado, IconeRestaurar, IconeSelecionado } from '../../ui/icones'
import { faixasDaProgressao, rotuloRegra, unidadeCarga } from './prescricao'

const regras = RegraProgressao.options

const explicacao: Record<RegraProgressao, string> = {
  dupla:
    'Sobe as reps dentro da faixa; quando todas as séries chegam ao topo, aumenta a carga e volta ao início da faixa.',
  rpe: 'Ajusta a carga pelo RPE: série mais fácil que o alvo, sobe; mais difícil, desce.',
  percentual: 'A carga é a % de cada série sobre o seu 1RM estimado; sobe quando o 1RM sobe.',
  nenhuma: 'Sem sugestão: você escolhe a carga na hora do treino.',
}

type Props = {
  prescrito: ExercicioPrescrito
  equipamento: Equipamento
  onMudar: (mudancas: Pick<Partial<ExercicioPrescrito>, 'regraProgressao' | 'incrementoKg'>) => void
}

/** Regra de progressão do exercício e seus parâmetros (S2.4, ADR-0031). Só configuração; o cálculo é da S4.3. */
export function CardProgressao({ prescrito, equipamento, onMudar }: Props) {
  const regra = prescrito.regraProgressao
  const padrao = incrementoPadraoKg(equipamento)
  const unidade = unidadeCarga(prescrito.modoCarga)
  const faixas = faixasDaProgressao(prescrito.series)

  return (
    <Card titulo="Progressão">
      <div role="radiogroup" aria-label="Regra de progressão" className="-mx-4 flex flex-col">
        {regras.map((r) => {
          const ativa = regra === r
          return (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={ativa}
              onClick={() => onMudar({ regraProgressao: r })}
              className="flex min-h-14 w-full items-start gap-3 px-4 py-3 text-left active:bg-superficie-alta"
            >
              {ativa ? (
                <IconeSelecionado
                  aria-hidden
                  width={24}
                  height={24}
                  className="shrink-0 text-ouro"
                />
              ) : (
                <IconeNaoSelecionado
                  aria-hidden
                  width={24}
                  height={24}
                  className="shrink-0 text-texto-2"
                />
              )}
              <span className="min-w-0 flex-1">
                <span className={cx('block font-medium', ativa && 'text-ouro')}>
                  {rotuloRegra[r]}
                </span>
                <span className="block text-sm text-texto-2">{explicacao[r]}</span>
              </span>
            </button>
          )
        })}
      </div>

      {regra === 'dupla' && (
        <div className="mt-3 flex flex-col gap-3 border-t border-borda pt-4">
          {faixas.length === 0 ? (
            <Aviso>
              A progressão dupla precisa de uma faixa de reps nas séries de trabalho (ex.: 8 a 12).
            </Aviso>
          ) : (
            <p className="text-sm text-texto-2">
              Faixa de reps:{' '}
              <span className="numeros font-semibold text-texto">{faixas.join(', ')}</span> (das
              séries de trabalho)
            </p>
          )}
          <Stepper
            rotulo="Incremento de carga"
            valor={prescrito.incrementoKg ?? padrao}
            onChange={(v) => onMudar({ incrementoKg: v })}
            passo={0.5}
            min={0.5}
            max={20}
            unidade={unidade}
          />
          {prescrito.incrementoKg === null ? (
            <p className="text-sm text-texto-2">Padrão para este equipamento.</p>
          ) : (
            <Botao
              variante="fantasma"
              icone={IconeRestaurar}
              larguraTotal
              onClick={() => onMudar({ incrementoKg: null })}
            >
              Voltar ao padrão ({formatarNumero(padrao)} {unidade})
            </Botao>
          )}
        </div>
      )}

      {regra === 'rpe' && !prescrito.series.some((s) => s.rpeAlvo !== null) && (
        <div className="mt-3 border-t border-borda pt-4">
          <Aviso>Defina o RPE alvo em pelo menos uma série para esta regra funcionar.</Aviso>
        </div>
      )}

      {regra === 'percentual' && !prescrito.series.some((s) => s.percentual1RM !== null) && (
        <div className="mt-3 border-t border-borda pt-4">
          <Aviso>Defina a % do 1RM em pelo menos uma série para esta regra funcionar.</Aviso>
        </div>
      )}
    </Card>
  )
}

function Aviso({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2 rounded-xl bg-superficie-alta p-3 text-sm">
      <IconeAviso aria-hidden width={20} height={20} className="shrink-0 text-ouro" />
      <span>{children}</span>
    </p>
  )
}
