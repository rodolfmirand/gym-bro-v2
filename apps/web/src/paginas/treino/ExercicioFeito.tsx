import { useId, useState } from 'react'
import { rotuloTipoSerie, type Recorde, type SerieExecutada } from '@gymbro/shared'
import { detalhesAerobico, textoAerobico } from '../../dados/aerobico'
import { numerosDasSeries } from '../../dados/execucao'
import type { ResumoExercicio } from '../../dados/resumo'
import { Seta } from '../../ui/componentes/Lista'
import { cx } from '../../ui/cx'
import { formatarNumero } from '../../ui/formato'
import { IconeExpandir, IconeNota, IconeRecordeAtivo } from '../../ui/icones'
import { IconeModalidade } from '../../ui/IconeModalidade'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { plural } from '../fichas/caminhos'
import { unidadeCurta } from './CardExercicio'

const classeCabecalho =
  'flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left active:bg-superficie-alta'

/**
 * Exercício no detalhe de um treino (ADR-0072): ícone, nome e números; tocar abre as séries, e tocar numa série abre
 * a correção. O aeróbico não tem séries: a linha já mostra o que foi feito e abre a correção.
 */
export function ExercicioFeito({
  item,
  feitas,
  recordes,
  onSerie,
  onAerobico,
}: {
  item: ResumoExercicio
  feitas: SerieExecutada[]
  recordes: Map<string, Recorde[]>
  onSerie: (id: string) => void
  onAerobico: (id: string) => void
}) {
  const { exercicioSessao: e, exercicio, tonelagemKg, aerobico } = item
  const [aberto, setAberto] = useState(false)
  const idSeries = useId()

  const nome = (
    <span className="block font-medium">
      {e.grupoSuperset !== null && (
        <span className="mr-1.5 text-xs font-semibold text-ouro">{e.grupoSuperset}</span>
      )}
      {exercicio?.nome ?? 'Exercício removido'}
    </span>
  )

  if (aerobico) {
    const modalidade = exercicio?.aerobico ?? 'outro'
    const detalhes = detalhesAerobico(aerobico)
    return (
      <li>
        <button type="button" onClick={() => onAerobico(aerobico.id)} className={classeCabecalho}>
          <span className="flex size-10 shrink-0 items-center justify-center text-ouro">
            <IconeModalidade modalidade={modalidade} tamanho={30} />
          </span>
          <span className="numeros min-w-0 flex-1">
            {nome}
            <span className="block text-sm text-texto-2">
              {textoAerobico(modalidade, aerobico)}
            </span>
            {detalhes && <span className="block text-sm text-texto-2">{detalhes}</span>}
            {aerobico.notas && (
              <span className="block text-sm whitespace-pre-line text-texto-2">
                {aerobico.notas}
              </span>
            )}
          </span>
          <Seta />
        </button>
      </li>
    )
  }

  const trabalho = feitas.filter((f) => f.tipo !== 'aquecimento').length
  const numeros = numerosDasSeries(e.series)
  return (
    <li>
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={aberto ? idSeries : undefined}
        onClick={() => setAberto(!aberto)}
        className={classeCabecalho}
      >
        <span className="flex size-10 shrink-0 items-center justify-center">
          {exercicio && (
            <IconeMusculo grupo={exercicio.musculosPrimarios[0] ?? 'peito'} tamanho={40} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          {nome}
          <span className="numeros block text-sm text-texto-2">
            {trabalho > 0 ? plural(trabalho, 'série', 'séries') : 'Só aquecimento'}
            {tonelagemKg > 0 && ` · ${formatarNumero(Math.round(tonelagemKg), 0)} kg`}
          </span>
        </span>
        {feitas.some((f) => recordes.has(f.id)) && (
          <IconeRecordeAtivo
            role="img"
            aria-label="Com recorde"
            width={16}
            height={16}
            className="shrink-0 text-ouro"
          />
        )}
        <IconeExpandir
          aria-hidden
          width={16}
          height={16}
          className={cx('shrink-0 text-texto-2 transition-transform', aberto && 'rotate-180')}
        />
      </button>
      {aberto && (
        <ul id={idSeries} className="pb-2">
          {feitas.map((f) => {
            const aquecimento = f.tipo === 'aquecimento'
            const rotulo = aquecimento
              ? 'Aquec.'
              : f.tipo === 'trabalho'
                ? String(numeros[f.ordem] ?? '')
                : rotuloTipoSerie[f.tipo]
            const rpe = f.rpe === null ? '' : ` @ ${formatarNumero(f.rpe)}`
            return (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => onSerie(f.id)}
                  aria-label={`Editar ${aquecimento ? 'aquecimento' : `série ${rotulo}`}`}
                  className={cx(
                    // pl-[4.25rem]: as séries alinham com o nome, depois do ícone.
                    'flex min-h-11 w-full items-center gap-3 pr-4 pl-[4.25rem] text-left active:bg-superficie-alta',
                    aquecimento ? 'text-sm text-texto-2' : 'text-base',
                  )}
                >
                  <span
                    className={cx(
                      'numeros w-14 shrink-0 text-sm font-semibold',
                      f.tipo === 'trabalho' ? 'text-texto-2' : 'text-ouro',
                    )}
                  >
                    {rotulo}
                  </span>
                  <span className="numeros min-w-0 flex-1">
                    {formatarNumero(f.cargaKg)}{' '}
                    <span className="text-sm text-texto-2">{unidadeCurta[f.modoCarga]}</span> ×{' '}
                    {f.reps}
                    {rpe}
                  </span>
                  {f.notas && (
                    <IconeNota
                      role="img"
                      aria-label="Com nota"
                      width={16}
                      height={16}
                      className="shrink-0 text-texto-2"
                    />
                  )}
                  {recordes.has(f.id) && (
                    <IconeRecordeAtivo
                      role="img"
                      aria-label="Recorde"
                      width={16}
                      height={16}
                      className="shrink-0 text-ouro"
                    />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}
