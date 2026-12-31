import {
  incrementoPadraoKg,
  rotuloTipoSerie,
  type Exercicio,
  type ModoCarga,
  type SerieExecutada,
  type SeriePrescrita,
} from '@gymbro/shared'
import {
  detalheRpe,
  normalizarRpe,
  numerosDasSeries,
  primeiraPendente,
  progresso,
  RPE_MAX,
  RPE_MIN,
  rpeInicial,
  type ExercicioEmExecucao,
} from '../../dados/execucao'
import type { ValoresSerie } from '../../dados/sessoes'
import { montarCarga, type Montagem, type TabelaAnilhas } from '@gymbro/shared'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Chip } from '../../ui/componentes/Chip'
import { Stepper } from '../../ui/componentes/Stepper'
import { cx } from '../../ui/cx'
import { formatarNumero } from '../../ui/formato'
import {
  IconeAquecimento,
  IconeConfirmar,
  IconeExecucao,
  IconeMenu,
  IconeNota,
  IconeRecordeAtivo,
  IconeRestaurar,
  IconeSerieConcluida,
  IconeSeriePendente,
  IconeSugestao,
} from '../../ui/icones'
import { TagEquipamento } from '../../ui/TagEquipamento'
import { textoAlvo, textoReps } from '../fichas/prescricao'
import { LinhaAnilhas } from './Anilhas'

/** Unidade da carga na execução (ADR-0024): "kg", "kg por lado" ou "kg cada lado". */
export const unidade: Record<ModoCarga, string> = {
  total: 'kg',
  por_lado: 'kg por lado',
  unilateral: 'kg cada lado',
}
/** Unidade curta na linha da série (ADR-0043): "80 kg × 5", "20 kg/lado × 10". */
export const unidadeCurta: Record<ModoCarga, string> = {
  total: 'kg',
  por_lado: 'kg/lado',
  unilateral: 'kg/lado',
}
const rotuloModo: Record<ModoCarga, string> = {
  total: 'kg',
  por_lado: 'por lado',
  unilateral: 'um lado',
}
const modos: ModoCarga[] = ['total', 'por_lado', 'unilateral']

/** Aviso de recorde abaixo da série que o bateu (ADR-0045). */
export type AvisoRecorde = { ordem: number; principal: string; outros: string | null }

/** Valores de uma série na tela: os feitos, os alterados (rascunho) ou os sugeridos. */
export type ValoresTela = ValoresSerie & { cargaVazia: boolean }

type Props = {
  item: ExercicioEmExecucao
  exercicio: Exercicio | undefined
  aberto: boolean
  /** Série com o painel aberto (só no card aberto); `null` = nenhuma. */
  foco: number | null
  ultimaVez: string | null
  /** Por que a carga sugerida é essa (ADR-0046); `null` sem regra de progressão. */
  motivoProgressao: string | null
  valoresDe: (ordem: number) => ValoresTela
  onAlternar: () => void
  onFocar: (ordem: number) => void
  onMudar: (ordem: number, mudancas: Partial<ValoresSerie>) => void
  onConcluir: (ordem: number) => void
  onDesfazer: (feita: SerieExecutada) => void
  /** Abre a folha "Tipo e nota" da série (ADR-0039). */
  onDetalhes: (ordem: number) => void
  onMenu: () => void
  /** Abre a animação da execução (ADR-0073); `null` = o exercício não tem. */
  onExecucao: (() => void) | null
  /** Barra e anilhas de Ajustes, para a calculadora (ADR-0041); `null` = não vale para este exercício. */
  barra: { pesoKg: number; tabela: TabelaAnilhas } | null
  onAnilhas: (ordem: number) => void
  /** O aquecimento ainda pode ser gerado (nenhuma série feita, ADR-0041). */
  podeGerarAquecimento: boolean
  avisoAquecimento: string | null
  onGerarAquecimento: () => void
  /** A série feita bateu recorde no dia em que foi feita (troféu na linha, ADR-0045)? */
  comRecorde: (serieId: string) => boolean
  avisoRecorde: AvisoRecorde | null
  onFecharAvisoRecorde: () => void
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
  motivoProgressao,
  valoresDe,
  onAlternar,
  onFocar,
  onMudar,
  onConcluir,
  onDesfazer,
  onDetalhes,
  onMenu,
  onExecucao,
  barra,
  onAnilhas,
  podeGerarAquecimento,
  avisoAquecimento,
  onGerarAquecimento,
  comRecorde,
  avisoRecorde,
  onFecharAvisoRecorde,
}: Props) {
  const { exercicioSessao: e, feitas } = item
  const nome = exercicio?.nome ?? 'Exercício removido'
  const total = e.series.length
  const terminado = primeiraPendente(item) === null && total > 0
  const p = progresso(item)
  const numeros = numerosDasSeries(e.series)
  // "série 2" ou "aquecimento 1": nome de cada série nos rótulos e no botão de concluir.
  let aquec = 0
  const nomes = e.series.map((s, i) =>
    s.tipo === 'aquecimento' ? `aquecimento ${++aquec}` : `série ${numeros[i] ?? i + 1}`,
  )

  return (
    <li className="overflow-hidden rounded-2xl bg-superficie">
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={aberto}
          onClick={onAlternar}
          className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left active:bg-superficie-alta"
        >
          <span className="flex size-10 shrink-0 items-center justify-center">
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
                {terminado ? 'Concluído' : `${p.feitas} de ${p.total} séries`}
              </span>
              {!terminado && p.aquecTotal > 0 && (
                <span className="numeros">
                  · aquec. {p.aquecFeitas} de {p.aquecTotal}
                </span>
              )}
              {exercicio && <TagEquipamento equipamento={exercicio.equipamento} />}
            </span>
          </span>
        </button>
        <BotaoIcone
          icone={IconeMenu}
          rotulo={`Opções de ${nome}`}
          className="mr-1"
          onClick={onMenu}
        />
      </div>

      {/* Card fechado (ex.: o recorde foi na última série e o app passou ao próximo exercício). */}
      {!aberto && avisoRecorde && (
        <BalaoRecorde aviso={avisoRecorde} onFechar={onFecharAvisoRecorde} />
      )}

      {aberto && (
        <>
          <div className="border-t border-borda px-4 py-2 text-sm text-texto-2">
            <div className="flex items-center justify-between gap-3">
              <p className="min-w-0">
                {ultimaVez ? (
                  <>
                    Última vez: <span className="numeros text-texto">{ultimaVez}</span>
                  </>
                ) : (
                  'Primeira vez'
                )}
              </p>
              {onExecucao && (
                <button
                  type="button"
                  onClick={onExecucao}
                  className="-my-2 -mr-2 flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-2 font-semibold text-ouro active:bg-superficie-alta"
                >
                  <IconeExecucao aria-hidden width={18} height={18} />
                  Ver execução
                </button>
              )}
            </div>
            {motivoProgressao && (
              <p className="mt-1 flex gap-2">
                <IconeSugestao aria-hidden width={16} height={16} className="mt-0.5 shrink-0" />
                <span className="numeros min-w-0">{motivoProgressao}</span>
              </p>
            )}
          </div>
          {podeGerarAquecimento && (
            <div className="flex flex-col border-t border-borda px-3 py-1">
              <button
                type="button"
                onClick={onGerarAquecimento}
                className="flex min-h-11 items-center gap-2 self-start rounded-xl px-1 text-sm font-semibold text-ouro active:bg-superficie-alta"
              >
                <IconeAquecimento aria-hidden width={18} height={18} />
                Gerar aquecimento
              </button>
              {avisoAquecimento && (
                <p role="status" className="px-1 pb-1 text-sm text-texto-2">
                  {avisoAquecimento}
                </p>
              )}
            </div>
          )}
          {e.notas && (
            <p className="flex gap-2 border-t border-borda px-4 py-2 text-sm text-texto-2">
              <IconeNota aria-hidden width={16} height={16} className="mt-0.5 shrink-0" />
              <span className="min-w-0 whitespace-pre-line">{e.notas}</span>
            </p>
          )}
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
                const aquecimento = plano.tipo === 'aquecimento'
                const nomeSerie = nomes[ordem] ?? `série ${ordem + 1}`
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
                        aria-label={`${nomeSerie[0]?.toUpperCase()}${nomeSerie.slice(1)}${feita ? ', feita' : ''}`}
                        className={cx(
                          'flex min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left active:bg-superficie-alta',
                          aquecimento ? 'min-h-12' : 'min-h-14',
                        )}
                      >
                        <span
                          className={cx(
                            'numeros w-14 shrink-0 text-sm font-semibold',
                            plano.tipo === 'trabalho' ? 'text-texto-2' : 'text-ouro',
                          )}
                        >
                          {aquecimento
                            ? 'Aquec.'
                            : plano.tipo === 'trabalho'
                              ? numeros[ordem]
                              : rotuloTipoSerie[plano.tipo]}
                        </span>
                        <span className="min-w-0 flex-1 text-sm text-texto-2">
                          {textoReps(plano)}
                          {textoAlvo(plano, e.modoCarga)}
                        </span>
                        <span
                          className={cx(
                            'numeros flex shrink-0 items-center gap-1.5',
                            aquecimento ? 'text-sm' : 'text-base',
                            feita && !aquecimento ? 'font-semibold text-texto' : 'text-texto-2',
                          )}
                        >
                          {feita && comRecorde(feita.id) && (
                            <IconeRecordeAtivo
                              role="img"
                              aria-label="Recorde"
                              width={16}
                              height={16}
                              className="text-ouro"
                            />
                          )}
                          {feita?.notas && (
                            <IconeNota
                              role="img"
                              aria-label="Com nota"
                              width={16}
                              height={16}
                              className="text-texto-2"
                            />
                          )}
                          <span>
                            {valores.cargaVazia ? (
                              '—'
                            ) : (
                              <>
                                {formatarNumero(valores.cargaKg)}
                                <span className="text-xs font-normal text-texto-2">
                                  {' '}
                                  {unidadeCurta[valores.modoCarga]}
                                </span>
                              </>
                            )}{' '}
                            × {valores.reps}
                            {valores.rpe !== null && ` @ ${formatarNumero(valores.rpe, 1)}`}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={feita ? `Desfazer ${nomeSerie}` : `Concluir ${nomeSerie}`}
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
                    {avisoRecorde?.ordem === ordem && (
                      <BalaoRecorde aviso={avisoRecorde} onFechar={onFecharAvisoRecorde} />
                    )}
                    {emFoco && (
                      <PainelSerie
                        plano={plano}
                        rotuloConcluir={
                          aquecimento ? 'Concluir aquecimento' : `Concluir ${nomeSerie}`
                        }
                        feita={feita}
                        valores={valores}
                        passoCarga={exercicio ? incrementoPadraoKg(exercicio.equipamento) : 2.5}
                        onMudar={(m) => onMudar(ordem, m)}
                        onConcluir={() => onConcluir(ordem)}
                        onDesfazer={() => feita && onDesfazer(feita)}
                        onDetalhes={() => onDetalhes(ordem)}
                        // Calculadora de anilhas: barra, modo "total" (ADR-0041).
                        montagem={
                          barra && valores.modoCarga === 'total' && !valores.cargaVazia
                            ? montarCarga(valores.cargaKg, barra.pesoKg, barra.tabela)
                            : null
                        }
                        onAnilhas={() => onAnilhas(ordem)}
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

/**
 * Painel da série em foco: carga, reps, RPE, modo de carga e concluir (ou salvar a correção de uma série feita).
 */
function PainelSerie({
  plano,
  rotuloConcluir,
  feita,
  valores,
  passoCarga,
  onMudar,
  onConcluir,
  onDesfazer,
  onDetalhes,
  montagem,
  onAnilhas,
}: {
  plano: SeriePrescrita
  rotuloConcluir: string
  feita: SerieExecutada | undefined
  valores: ValoresTela
  passoCarga: number
  onMudar: (mudancas: Partial<ValoresSerie>) => void
  onConcluir: () => void
  onDesfazer: () => void
  onDetalhes: () => void
  montagem: Montagem | null
  onAnilhas: () => void
}) {
  const { cargaKg, reps, modoCarga, rpe, notas } = valores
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
            className="flex-1 justify-center px-2"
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
      {montagem && <LinhaAnilhas montagem={montagem} onAbrir={onAnilhas} />}
      <Stepper
        rotulo="Reps"
        digitavel
        valor={reps}
        min={0}
        max={100}
        casas={0}
        onChange={(v) => onMudar({ reps: Math.round(v) })}
      />
      {/* RPE começa vazio; o primeiro toque vai ao alvo (ou 8); abaixo de 6 volta a vazio (ADR-0039). */}
      <Stepper
        rotulo="RPE"
        digitavel
        vazio={rpe === null}
        valor={rpe ?? rpeInicial(plano.rpeAlvo)}
        passo={0.5}
        min={RPE_MIN - 0.5}
        max={RPE_MAX}
        casas={1}
        detalhe={detalheRpe(rpe, plano.rpeAlvo)}
        onChange={(v) => onMudar({ rpe: normalizarRpe(v) })}
      />
      <button
        type="button"
        onClick={onDetalhes}
        className="flex min-h-11 items-center gap-2 rounded-xl px-1 text-left text-sm text-texto-2 active:bg-superficie-alta"
      >
        <IconeNota aria-hidden width={18} height={18} className="shrink-0" />
        <span className="min-w-0">
          <span className="font-medium text-texto">Tipo e nota</span>
          {' · '}
          {rotuloTipoSerie[plano.tipo]}
          {notas && <span className="block truncate">{notas}</span>}
        </span>
      </button>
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
          {rotuloConcluir[0]?.toUpperCase()}
          {rotuloConcluir.slice(1)}
        </Botao>
      )}
    </div>
  )
}

/** Aviso em ouro do recorde (ADR-0045); tocar fecha. */
function BalaoRecorde({ aviso, onFechar }: { aviso: AvisoRecorde; onFechar: () => void }) {
  return (
    <button
      type="button"
      role="status"
      onClick={onFechar}
      aria-label={`${aviso.principal}${aviso.outros ? `, ${aviso.outros}` : ''}. Toque para fechar`}
      className="mx-4 mb-2 flex w-[calc(100%-2rem)] items-center gap-2.5 rounded-xl border border-ouro/60 bg-ouro/10 px-3 py-2 text-left active:bg-ouro/20"
    >
      <IconeRecordeAtivo aria-hidden width={22} height={22} className="shrink-0 text-ouro" />
      <span className="numeros min-w-0 flex-1 text-sm font-semibold text-ouro">
        {aviso.principal}
        {aviso.outros && <span className="font-normal text-texto-2"> · {aviso.outros}</span>}
      </span>
    </button>
  )
}
