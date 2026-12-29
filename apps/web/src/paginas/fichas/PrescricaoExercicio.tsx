import { arrayMove } from '@dnd-kit/sortable'
import {
  ModoCarga,
  rotuloModalidade,
  rotuloModoCarga,
  rotuloTipoSerie,
  TipoSerie,
  type ExercicioPrescrito,
  type SeriePrescrita,
} from '@gymbro/shared'
import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import {
  editarPrescricao,
  juntarExercicioComProximo,
  removerExercicio,
  reordenarExercicios,
  separarExercicio,
  useEditorDia,
  type EditorDia,
} from '../../dados/programas'
import { textoMeta } from '../../dados/aerobico'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { CampoNumerico } from '../../ui/componentes/CampoNumerico'
import { Card } from '../../ui/componentes/Card'
import { Chip } from '../../ui/componentes/Chip'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { Stepper } from '../../ui/componentes/Stepper'
import { cx } from '../../ui/cx'
import { formatarNumero } from '../../ui/formato'
import {
  IconeAvancar,
  IconeDescer,
  IconeDuplicar,
  IconeExercicios,
  IconeFichas,
  IconeJuntar,
  IconeMais,
  IconeMenu,
  IconeProgresso,
  IconeRemover,
  IconeSeparar,
  IconeSubir,
  IconeTimer,
  IconeVoltar,
} from '../../ui/icones'
import { caminhoExercicio, explicacaoModo } from '../exercicios/dados'
import { caminhoDia } from './caminhos'
import { ItemMenu } from './ItemMenu'
import { CardMeta } from './CardMeta'
import { CardProgressao } from './CardProgressao'
import {
  formatarDescanso,
  resumoSeries,
  textoAlvo,
  textoProgressao,
  textoReps,
  unidadeCarga,
} from './prescricao'

const MAX_SERIES = 30
const tipos = TipoSerie.options
const modos = ModoCarga.options
const atalhosDescanso = [60, 90, 120, 180, 240, 300]
const valoresRpe = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10]

/**
 * Prescrição de um exercício do dia (S2.3, ADR-0030): no aeróbico, a meta (ADR-0070); nos outros, séries, progressão (S2.4, ADR-0031), descanso, modo de
 * carga e notas; salva na hora.
 */
export function PrescricaoExercicio() {
  const { diaId, prescritoId } = useParams()
  const dados = useEditorDia(diaId)
  const navegar = useNavigate()

  if (dados === undefined) return null
  const indice = dados?.exercicios.findIndex((e) => e.prescrito.id === prescritoId) ?? -1
  if (!dados || indice < 0)
    return (
      <Pagina titulo="Exercício">
        <EstadoVazio
          icone={IconeFichas}
          titulo="Exercício não encontrado"
          texto="Ele pode ter sido removido do dia."
          acao={<Botao onClick={() => navegar('/fichas')}>Ver fichas</Botao>}
        />
      </Pagina>
    )
  return <Editor dados={dados} indice={indice} />
}

type Folha = { tipo: 'menu' } | { tipo: 'serie'; indice: number }

function Editor({ dados, indice }: { dados: EditorDia; indice: number }) {
  const { programa, semana, dia, exercicios } = dados
  const navegar = useNavigate()
  const local = useLocation()
  const [folha, setFolha] = useState<Folha | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  const atual = exercicios[indice]
  if (!atual) return null
  const { prescrito, exercicio } = atual
  const { metaAerobica } = prescrito
  const modalidade = exercicio?.aerobico ?? 'outro'
  const proximo = exercicios[indice + 1]
  const ids = exercicios.map((e) => e.prescrito.id)
  const caminhoDoDia = caminhoDia(programa.id, dia.id)

  const voltar = () => (local.key === 'default' ? navegar(caminhoDoDia) : navegar(-1))
  const fechar = (tipo: Folha['tipo']) => setFolha((f) => (f?.tipo === tipo ? null : f))

  async function executar(acao: () => Promise<unknown>) {
    setErro(null)
    try {
      await acao()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  const salvar = (mudancas: Parameters<typeof editarPrescricao>[1]) =>
    void executar(() => editarPrescricao(prescrito.id, mudancas))
  const salvarSeries = (series: SeriePrescrita[]) => salvar({ series })

  const serieAberta = folha?.tipo === 'serie' ? prescrito.series[folha.indice] : undefined

  return (
    <Pagina
      titulo={exercicio?.nome ?? 'Exercício'}
      voltar={<BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />}
      acao={
        <BotaoIcone
          icone={IconeMenu}
          rotulo="Opções do exercício"
          onClick={() => setFolha({ tipo: 'menu' })}
        />
      }
    >
      <p className="-mt-2 text-sm text-texto-2">
        {dia.nome} · Semana {semana.ordem + 1}
        {semana.deload && ' (deload)'} · {indice + 1}º exercício
      </p>

      <section
        aria-label="Resumo da prescrição"
        className="rounded-2xl border border-ouro/30 bg-ouro/10 p-4"
      >
        <p className="text-lg leading-snug font-semibold">
          {metaAerobica
            ? (textoMeta(modalidade, metaAerobica) ?? 'Sem meta')
            : resumoSeries(prescrito.series, prescrito.modoCarga)}
        </p>
        {metaAerobica ? (
          <p className="mt-1 text-sm text-texto-2">Aeróbico · {rotuloModalidade[modalidade]}</p>
        ) : (
          <>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-texto-2">
              <IconeTimer aria-hidden width={16} height={16} />
              Descanso {formatarDescanso(prescrito.descansoSegundos)}
              {prescrito.modoCarga !== 'total' &&
                ` · carga ${rotuloModoCarga[prescrito.modoCarga].toLowerCase()}`}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-texto-2">
              <IconeProgresso aria-hidden width={16} height={16} />
              {textoProgressao(prescrito, exercicio?.equipamento ?? 'outro')}
            </p>
          </>
        )}
      </section>

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      {metaAerobica ? (
        <CardMeta
          key={`meta-${prescrito.id}`}
          modalidade={modalidade}
          inicial={metaAerobica}
          onSalvar={(meta) => salvar({ metaAerobica: meta })}
        />
      ) : (
        <>
          <Card titulo="Séries">
            <ol className="-mx-4 divide-y divide-borda border-y border-borda">
              {prescrito.series.map((s, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => setFolha({ tipo: 'serie', indice: i })}
                    className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left active:bg-superficie-alta"
                  >
                    <span className="numeros w-6 shrink-0 text-center font-semibold text-texto-2">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cx(
                          'block text-xs font-semibold tracking-wide uppercase',
                          s.tipo === 'trabalho' ? 'text-texto-2' : 'text-ouro',
                        )}
                      >
                        {rotuloTipoSerie[s.tipo]}
                      </span>
                      <span className="numeros block font-medium">
                        {textoReps(s)} {textoReps(s) === '1' ? 'rep' : 'reps'}
                        {textoAlvo(s, prescrito.modoCarga)}
                      </span>
                    </span>
                    <IconeAvancar
                      aria-hidden
                      width={20}
                      height={20}
                      className="shrink-0 text-texto-2"
                    />
                  </button>
                </li>
              ))}
            </ol>
            <Botao
              variante="secundario"
              icone={IconeMais}
              larguraTotal
              className="mt-4"
              disabled={prescrito.series.length >= MAX_SERIES}
              onClick={() => {
                const ultima = prescrito.series.at(-1)
                if (ultima) salvarSeries([...prescrito.series, { ...ultima }])
              }}
            >
              Série
            </Botao>
          </Card>

          <CardProgressao
            prescrito={prescrito}
            equipamento={exercicio?.equipamento ?? 'outro'}
            onMudar={salvar}
          />

          <Card titulo="Descanso entre séries">
            <div className="mb-3 flex flex-wrap gap-2">
              {atalhosDescanso.map((seg) => (
                <Chip
                  key={seg}
                  ativo={prescrito.descansoSegundos === seg}
                  onClick={() => salvar({ descansoSegundos: seg })}
                >
                  {formatarDescanso(seg)}
                </Chip>
              ))}
            </div>
            <Stepper
              rotulo="Descanso"
              valor={prescrito.descansoSegundos}
              onChange={(v) => salvar({ descansoSegundos: v })}
              passo={15}
              min={0}
              max={1800}
              formatar={formatarDescanso}
            />
          </Card>

          <Card titulo="Modo de carga">
            <div role="radiogroup" aria-label="Modo de carga" className="grid grid-cols-3 gap-2">
              {modos.map((m) => (
                <Chip
                  key={m}
                  role="radio"
                  aria-pressed={undefined}
                  aria-checked={prescrito.modoCarga === m}
                  ativo={prescrito.modoCarga === m}
                  onClick={() => salvar({ modoCarga: m })}
                  className="justify-center"
                >
                  {rotuloModoCarga[m]}
                </Chip>
              ))}
            </div>
            <p className="mt-2 text-sm text-texto-2">{explicacaoModo[prescrito.modoCarga]}</p>
          </Card>
        </>
      )}

      <Notas
        key={prescrito.id}
        inicial={prescrito.notas}
        exemplo={
          metaAerobica
            ? 'Ex.: ritmo de conversa; últimos 5 min leves.'
            : 'Ex.: cluster 2+2+2 com 15 s entre blocos; pausa de 1 s no peito.'
        }
        onSalvar={(notas) => {
          if (notas !== prescrito.notas) salvar({ notas })
        }}
      />

      <FolhaSerie
        key={folha?.tipo === 'serie' ? `serie-${folha.indice}` : 'fechada'}
        aberta={serieAberta !== undefined}
        onFechar={() => fechar('serie')}
        numero={folha?.tipo === 'serie' ? folha.indice + 1 : 0}
        serie={serieAberta}
        prescrito={prescrito}
        onMudar={(nova) => {
          if (folha?.tipo !== 'serie') return
          salvarSeries(prescrito.series.map((s, i) => (i === folha.indice ? nova : s)))
        }}
        onDuplicar={() => {
          if (folha?.tipo !== 'serie' || !serieAberta) return
          const copia = [...prescrito.series]
          copia.splice(folha.indice + 1, 0, { ...serieAberta })
          salvarSeries(copia)
          setFolha({ tipo: 'serie', indice: folha.indice + 1 })
        }}
        onRemover={() => {
          if (folha?.tipo !== 'serie') return
          salvarSeries(prescrito.series.filter((_, i) => i !== folha.indice))
          setFolha(null)
        }}
      />

      <FolhaInferior
        aberta={folha?.tipo === 'menu'}
        onFechar={() => fechar('menu')}
        titulo={exercicio?.nome ?? 'Exercício'}
      >
        <ul className="-mx-4 flex flex-col">
          <ItemMenu
            icone={IconeSubir}
            rotulo="Mover para cima"
            disabled={indice === 0}
            onClick={() =>
              void executar(() => reordenarExercicios(dia.id, arrayMove(ids, indice, indice - 1)))
            }
          />
          <ItemMenu
            icone={IconeDescer}
            rotulo="Mover para baixo"
            disabled={indice === exercicios.length - 1}
            onClick={() =>
              void executar(() => reordenarExercicios(dia.id, arrayMove(ids, indice, indice + 1)))
            }
          />
          {/* Aeróbico não entra em superset (ADR-0070). */}
          {proximo &&
            !metaAerobica &&
            !proximo.prescrito.metaAerobica &&
            (prescrito.grupoSuperset === null ||
              proximo.prescrito.grupoSuperset !== prescrito.grupoSuperset) && (
              <ItemMenu
                icone={IconeJuntar}
                rotulo="Juntar com o próximo"
                descricao={`Superset com ${proximo.exercicio?.nome ?? 'o próximo'}.`}
                onClick={() => {
                  setFolha(null)
                  void executar(() => juntarExercicioComProximo(prescrito.id))
                }}
              />
            )}
          {prescrito.grupoSuperset !== null && (
            <ItemMenu
              icone={IconeSeparar}
              rotulo={`Tirar do superset ${prescrito.grupoSuperset}`}
              onClick={() => {
                setFolha(null)
                void executar(() => separarExercicio(prescrito.id))
              }}
            />
          )}
          {exercicio && (
            <ItemMenu
              icone={IconeExercicios}
              rotulo="Ver na biblioteca"
              onClick={() => {
                setFolha(null)
                navegar(caminhoExercicio(prescrito.exercicioId))
              }}
            />
          )}
          <ItemMenu
            icone={IconeRemover}
            rotulo="Remover do dia"
            perigo
            onClick={() => {
              setFolha(null)
              void executar(async () => {
                await removerExercicio(prescrito.id)
                navegar(caminhoDoDia, { replace: true })
              })
            }}
          />
        </ul>
      </FolhaInferior>
    </Pagina>
  )
}

function Notas({
  inicial,
  exemplo,
  onSalvar,
}: {
  inicial: string
  exemplo: string
  onSalvar: (notas: string) => void
}) {
  const [texto, setTexto] = useState(inicial)
  return (
    <Card titulo={<label htmlFor="notas-prescricao">Notas</label>}>
      <textarea
        id="notas-prescricao"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => onSalvar(texto)}
        maxLength={500}
        rows={3}
        placeholder={exemplo}
        className="w-full rounded-xl bg-superficie-alta px-4 py-3 text-base placeholder:text-texto-2/70 focus:ring-1 focus:ring-ouro/60 focus:outline-none"
      />
    </Card>
  )
}

type AlvoCarga = 'nenhum' | 'carga' | 'percentual'

function FolhaSerie({
  aberta,
  onFechar,
  numero,
  serie,
  prescrito,
  onMudar,
  onDuplicar,
  onRemover,
}: {
  aberta: boolean
  onFechar: () => void
  numero: number
  serie: SeriePrescrita | undefined
  prescrito: ExercicioPrescrito
  onMudar: (serie: SeriePrescrita) => void
  onDuplicar: () => void
  onRemover: () => void
}) {
  // Qual campo de carga aparece: "carga" pode estar escolhida antes de ter um número digitado.
  const [alvo, setAlvo] = useState<AlvoCarga>(
    serie?.percentual1RM != null ? 'percentual' : serie?.cargaKg != null ? 'carga' : 'nenhum',
  )
  const [faixa, setFaixa] = useState(serie ? serie.repsMax > serie.repsMin : false)

  return (
    <FolhaInferior aberta={aberta} onFechar={onFechar} titulo={`Série ${numero}`}>
      {serie && (
        <div className="flex flex-col gap-5">
          <fieldset>
            <legend className="mb-2 font-semibold">Tipo</legend>
            <div className="grid grid-cols-3 gap-2">
              {tipos.map((t) => (
                <Chip
                  key={t}
                  ativo={serie.tipo === t}
                  onClick={() =>
                    onMudar({
                      ...serie,
                      tipo: t,
                      // AMRAP tem só o mínimo de reps.
                      repsMax: t === 'amrap' ? serie.repsMin : serie.repsMax,
                    })
                  }
                  className="justify-center px-2"
                >
                  {rotuloTipoSerie[t]}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 font-semibold">Repetições</legend>
            {serie.tipo !== 'amrap' && (
              <div className="grid grid-cols-2 gap-2">
                <Chip
                  ativo={!faixa}
                  onClick={() => {
                    setFaixa(false)
                    onMudar({ ...serie, repsMax: serie.repsMin })
                  }}
                  className="justify-center"
                >
                  Fixas
                </Chip>
                <Chip
                  ativo={faixa}
                  onClick={() => {
                    setFaixa(true)
                    if (serie.repsMax === serie.repsMin)
                      onMudar({ ...serie, repsMax: Math.min(100, serie.repsMin + 4) })
                  }}
                  className="justify-center"
                >
                  Faixa
                </Chip>
              </div>
            )}
            <Stepper
              rotulo={serie.tipo === 'amrap' ? 'Mínimo de reps' : faixa ? 'De (reps)' : 'Reps'}
              valor={serie.repsMin}
              min={1}
              max={100}
              onChange={(v) =>
                onMudar({
                  ...serie,
                  repsMin: v,
                  repsMax: faixa && serie.tipo !== 'amrap' ? Math.max(v, serie.repsMax) : v,
                })
              }
            />
            {faixa && serie.tipo !== 'amrap' && (
              <Stepper
                rotulo="Até (reps)"
                valor={serie.repsMax}
                min={serie.repsMin}
                max={100}
                onChange={(v) => onMudar({ ...serie, repsMax: v })}
              />
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 font-semibold">Carga</legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['nenhum', 'Livre'],
                  ['carga', 'Carga'],
                  ['percentual', '% do 1RM'],
                ] as const
              ).map(([valor, rotulo]) => (
                <Chip
                  key={valor}
                  ativo={alvo === valor}
                  onClick={() => {
                    setAlvo(valor)
                    onMudar({
                      ...serie,
                      cargaKg: valor === 'carga' ? serie.cargaKg : null,
                      percentual1RM: valor === 'percentual' ? (serie.percentual1RM ?? 75) : null,
                    })
                  }}
                  className="justify-center px-2"
                >
                  {rotulo}
                </Chip>
              ))}
            </div>
            {alvo === 'carga' && (
              <CampoNumerico
                rotulo="Carga"
                valor={serie.cargaKg}
                unidade={unidadeCarga(prescrito.modoCarga)}
                placeholder="Ex.: 100"
                onChange={(v) =>
                  onMudar({
                    ...serie,
                    cargaKg: v === null ? null : Math.min(1000, Math.max(0, v)),
                  })
                }
              />
            )}
            {alvo === 'percentual' && serie.percentual1RM !== null && (
              <Stepper
                rotulo="% do 1RM"
                valor={serie.percentual1RM}
                passo={2.5}
                min={30}
                max={110}
                unidade="%"
                casas={1}
                onChange={(v) => onMudar({ ...serie, percentual1RM: v })}
              />
            )}
            {alvo === 'nenhum' && (
              <p className="text-sm text-texto-2">A carga é escolhida na hora do treino.</p>
            )}
          </fieldset>

          <fieldset>
            <legend className="mb-2 font-semibold">RPE alvo</legend>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
              <Chip
                ativo={serie.rpeAlvo === null}
                onClick={() => onMudar({ ...serie, rpeAlvo: null })}
              >
                Sem RPE
              </Chip>
              {valoresRpe.map((r) => (
                <Chip
                  key={r}
                  ativo={serie.rpeAlvo === r}
                  onClick={() => onMudar({ ...serie, rpeAlvo: r })}
                  className="numeros"
                >
                  {formatarNumero(r, 1)}
                </Chip>
              ))}
            </div>
            <p className="mt-2 text-sm text-texto-2">
              {serie.rpeAlvo === null
                ? 'Sem esforço alvo.'
                : `RPE ${formatarNumero(serie.rpeAlvo, 1)} · RIR ${formatarNumero(10 - serie.rpeAlvo, 1)} (reps que sobram)`}
            </p>
          </fieldset>

          <div className="grid grid-cols-2 gap-2">
            <Botao
              variante="secundario"
              icone={IconeDuplicar}
              disabled={prescrito.series.length >= MAX_SERIES}
              onClick={onDuplicar}
            >
              Duplicar
            </Botao>
            <Botao
              variante="perigo"
              icone={IconeRemover}
              disabled={prescrito.series.length <= 1}
              onClick={onRemover}
            >
              Remover
            </Botao>
          </div>
          <Botao larguraTotal onClick={onFechar}>
            Pronto
          </Botao>
        </div>
      )}
    </FolhaInferior>
  )
}
