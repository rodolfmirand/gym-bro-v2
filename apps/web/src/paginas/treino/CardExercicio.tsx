import {
  incrementoPadraoKg,
  rotuloTipoSerie,
  type Exercicio,
  type ModoCarga,
  type SerieExecutada,
} from '@gymbro/shared'
import { primeiraPendente, type ExercicioEmExecucao } from '../../dados/execucao'
import type { ValoresSerie } from '../../dados/sessoes'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Chip } from '../../ui/componentes/Chip'
import { Stepper } from '../../ui/componentes/Stepper'
import { cx } from '../../ui/cx'
import { formatarNumero } from '../../ui/formato'
import {
  IconeConfirmar,
  IconeMenu,
  IconeRestaurar,
  IconeSerieConcluida,
  IconeSeriePendente,
} from '../../ui/icones'
import { TagEquipamento } from '../../ui/TagEquipamento'
import { textoAlvo, textoReps } from '../fichas/prescricao'

/** Unidade da carga na execução (ADR-0024): "kg", "kg por lado" ou "kg cada lado". */
const unidade: Record<ModoCarga, string> = {
  total: 'kg',
  por_lado: 'kg por lado',
  unilateral: 'kg cada lado',
}
const rotuloModo: Record<ModoCarga, string> = {
  total: 'kg',
  por_lado: 'por lado',
  unilateral: 'um lado',
}
const modos: ModoCarga[] = ['total', 'por_lado', 'unilateral']

/** Valores de uma série na tela: os feitos, os alterados (rascunho) ou os sugeridos. */
export type ValoresTela = ValoresSerie & { cargaVazia: boolean }

type Props = {
  item: ExercicioEmExecucao
  exercicio: Exercicio | undefined
  aberto: boolean
  /** Série com o painel aberto (só no card aberto); `null` = nenhuma. */
  foco: number | null
  ultimaVez: string | null
  valoresDe: (ordem: number) => ValoresTela
  onAlternar: () => void
  onFocar: (ordem: number) => void
  onMudar: (ordem: number, mudancas: Partial<ValoresSerie>) => void
  onConcluir: (ordem: number) => void
  onDesfazer: (feita: SerieExecutada) => void
  onMenu: () => void
}

/**
 * Card de um exercício na execução (S3.2, ADR-0038): fechado mostra o progresso; aberto mostra a "última vez",
 * as séries e o painel da série em foco, com os steppers e "Concluir série".
 */
export function CardExercicio({
  item,
  exercicio,
  aberto,
  foco,
  ultimaVez,
  valoresDe,
  onAlternar,
  onFocar,
  onMudar,
  onConcluir,
  onDesfazer,
  onMenu,
}: Props) {
  const { exercicioSessao: e, feitas } = item
  const nome = exercicio?.nome ?? 'Exercício removido'
  const total = e.series.length
  const terminado = primeiraPendente(item) === null && total > 0

  return (
    <li
      className={cx(
        'overflow-hidden rounded-2xl border bg-superficie',
        aberto ? 'border-ouro/50' : 'border-borda',
      )}
    >
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={aberto}
          onClick={onAlternar}
          className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left active:bg-superficie-alta"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-superficie-alta">
            {exercicio && (
              <IconeMusculo grupo={exercicio.musculosPrimarios[0] ?? 'peito'} tamanho={40} />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">
              {e.grupoSuperset !== null && (
                <span className="mr-1.5 text-xs font-semibold text-ouro">{e.grupoSuperset}</span>
              )}
              {nome}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-texto-2">
              <span className={cx('numeros', terminado && 'font-medium text-ouro')}>
                {terminado ? 'Concluído' : `${feitas.size} de ${total} séries`}
              </span>
              {exercicio && <TagEquipamento equipamento={exercicio.equipamento} />}
            </span>
          </span>
        </button>
        <BotaoIcone
          icone={IconeMenu}
          rotulo={`Opções de ${nome}`}
          fantasma
          className="mr-1"
          onClick={onMenu}
        />
      </div>

      {aberto && (
        <>
          <p className="border-t border-borda px-4 py-2 text-sm text-texto-2">
            {ultimaVez ? (
              <>
                Última vez: <span className="numeros text-texto">{ultimaVez}</span>
              </>
            ) : (
              'Primeira vez'
            )}
          </p>
          {total === 0 ? (
            <p className="border-t border-borda px-4 py-3 text-sm text-texto-2">
              Sem séries. Adicione pelo menu do exercício.
            </p>
          ) : (
            <ol className="border-t border-borda">
              {e.series.map((plano, ordem) => {
                const feita = feitas.get(ordem)
                const valores = valoresDe(ordem)
                const emFoco = foco === ordem
                return (
                  <li
                    key={ordem}
                    className={cx(
                      'border-borda not-first:border-t',
                      emFoco && 'bg-superficie-alta/60',
                    )}
                  >
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => onFocar(ordem)}
                        aria-label={`Série ${ordem + 1}${feita ? ', feita' : ''}`}
                        className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left active:bg-superficie-alta"
                      >
                        <span
                          className={cx(
                            'numeros w-14 shrink-0 text-sm font-semibold',
                            plano.tipo === 'trabalho' ? 'text-texto-2' : 'text-ouro',
                          )}
                        >
                          {plano.tipo === 'trabalho'
                            ? ordem + 1
                            : plano.tipo === 'aquecimento'
                              ? 'Aquec.'
                              : rotuloTipoSerie[plano.tipo]}
                        </span>
                        <span className="min-w-0 flex-1 text-sm text-texto-2">
                          {textoReps(plano)}
                          {textoAlvo(plano, e.modoCarga)}
                        </span>
                        <span
                          className={cx(
                            'numeros shrink-0 text-base',
                            feita ? 'font-semibold text-texto' : 'text-texto-2',
                          )}
                        >
                          {valores.cargaVazia ? '—' : formatarNumero(valores.cargaKg)} ×{' '}
                          {valores.reps}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={
                          feita ? `Desfazer a série ${ordem + 1}` : `Concluir a série ${ordem + 1}`
                        }
                        aria-pressed={Boolean(feita)}
                        onClick={() => (feita ? onDesfazer(feita) : onConcluir(ordem))}
                        className="flex size-14 shrink-0 items-center justify-center active:bg-superficie-alta"
                      >
                        {feita ? (
                          <IconeSerieConcluida
                            aria-hidden
                            width={30}
                            height={30}
                            className="text-ouro"
                          />
                        ) : (
                          <IconeSeriePendente
                            aria-hidden
                            width={30}
                            height={30}
                            className="text-texto-2"
                          />
                        )}
                      </button>
                    </div>
                    {emFoco && (
                      <PainelSerie
                        ordem={ordem}
                        feita={feita}
                        valores={valores}
                        passoCarga={exercicio ? incrementoPadraoKg(exercicio.equipamento) : 2.5}
                        onMudar={(m) => onMudar(ordem, m)}
                        onConcluir={() => onConcluir(ordem)}
                        onDesfazer={() => feita && onDesfazer(feita)}
                      />
                    )}
                  </li>
                )
              })}
            </ol>
          )}
        </>
      )}
    </li>
  )
}

/** Painel da série em foco: carga, reps, modo de carga e concluir (ou salvar a correção de uma série feita). */
function PainelSerie({
  ordem,
  feita,
  valores,
  passoCarga,
  onMudar,
  onConcluir,
  onDesfazer,
}: {
  ordem: number
  feita: SerieExecutada | undefined
  valores: ValoresTela
  passoCarga: number
  onMudar: (mudancas: Partial<ValoresSerie>) => void
  onConcluir: () => void
  onDesfazer: () => void
}) {
  const { cargaKg, reps, modoCarga } = valores
  const detalhe =
    modoCarga === 'por_lado'
      ? `total ${formatarNumero(cargaKg * 2)} kg`
      : modoCarga === 'unilateral'
        ? 'reps de cada lado'
        : undefined

  return (
    <div className="flex flex-col gap-3 px-4 pt-1 pb-4">
      <div role="radiogroup" aria-label="Modo de carga" className="flex gap-2">
        {modos.map((m) => (
          <Chip
            key={m}
            role="radio"
            aria-pressed={undefined}
            aria-checked={modoCarga === m}
            ativo={modoCarga === m}
            className="min-h-9 flex-1 justify-center px-2"
            onClick={() => onMudar({ modoCarga: m })}
          >
            {rotuloModo[m]}
          </Chip>
        ))}
      </div>
      <Stepper
        rotulo="Carga"
        digitavel
        valor={cargaKg}
        passo={passoCarga}
        min={0}
        max={1000}
        unidade={unidade[modoCarga]}
        detalhe={detalhe}
        onChange={(v) => onMudar({ cargaKg: v })}
      />
      <Stepper
        rotulo="Reps"
        digitavel
        valor={reps}
        min={0}
        max={100}
        casas={0}
        onChange={(v) => onMudar({ reps: Math.round(v) })}
      />
      {feita ? (
        <div className="flex gap-2">
          <Botao variante="fantasma" icone={IconeRestaurar} className="flex-1" onClick={onDesfazer}>
            Desfazer
          </Botao>
          <Botao icone={IconeConfirmar} className="flex-1" onClick={onConcluir}>
            Salvar
          </Botao>
        </div>
      ) : (
        <Botao icone={IconeConfirmar} larguraTotal onClick={onConcluir}>
          Concluir série {ordem + 1}
        </Botao>
      )}
    </div>
  )
}
