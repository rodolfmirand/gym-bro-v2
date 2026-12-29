import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  rotuloDiaSemana,
  type Exercicio,
  type ExercicioPrescrito,
  type SemanaPrograma,
} from '@gymbro/shared'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import {
  copiarDiaParaSemanas,
  duplicarDia,
  editarDia,
  removerDia,
  reordenarExercicios,
  useEditorDia,
  type EditorDia as DadosEditor,
} from '../../dados/programas'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { cx } from '../../ui/cx'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { IconeEquipamento } from '../../ui/IconeEquipamento'
import { IconeModalidade } from '../../ui/IconeModalidade'
import { TagEquipamento } from '../../ui/TagEquipamento'
import {
  IconeArrastar,
  IconeCopiarSemanas,
  IconeDuplicar,
  IconeEditar,
  IconeExercicios,
  IconeFichas,
  IconeMais,
  IconeMenu,
  IconeNaoSelecionado,
  IconeRemover,
  IconeSelecionado,
  IconeVoltar,
} from '../../ui/icones'
import { caminhoDia, caminhoPrescricao, caminhoPrograma, juntar, plural } from './caminhos'
import { ItemMenu } from './ItemMenu'
import { FolhaDia } from './FolhaDia'
import { resumoPrescricao } from './prescricao'

type Folha = { tipo: 'menu' } | { tipo: 'editar' } | { tipo: 'copiar' } | { tipo: 'remover' }

/** Arrastar só na vertical. */
const soVertical: Modifier = ({ transform }) => ({ ...transform, x: 0 })

/**
 * Editor de um dia de treino (S2.2, ADR-0029): exercícios em ordem, arrastar para reordenar, superset, e o menu
 * do dia (editar, duplicar, copiar para as semanas seguintes, remover).
 */
export function EditorDia() {
  const { diaId } = useParams()
  const dados = useEditorDia(diaId)
  const navegar = useNavigate()

  if (dados === undefined) return null
  if (dados === null)
    return (
      <Pagina titulo="Dia de treino">
        <EstadoVazio
          icone={IconeFichas}
          titulo="Dia não encontrado"
          texto="Ele pode ter sido removido."
          acao={<Botao onClick={() => navegar('/fichas')}>Ver fichas</Botao>}
        />
      </Pagina>
    )
  return <Editor dados={dados} />
}

function Editor({ dados }: { dados: DadosEditor }) {
  const { programa, semana, semanas, dia, outrosDias, exercicios } = dados
  const navegar = useNavigate()
  const local = useLocation()
  const [folha, setFolha] = useState<Folha | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  // Ordem mostrada enquanto o banco grava a nova (sem isso o item pula de volta por um instante).
  const [ordemLocal, setOrdemLocal] = useState<string[] | null>(null)

  const idsBanco = exercicios.map((e) => e.prescrito.id)
  const chaveBanco = idsBanco.join()
  useEffect(() => setOrdemLocal(null), [chaveBanco])

  const porId = new Map(exercicios.map((e) => [e.prescrito.id, e]))
  const lista = (ordemLocal ?? idsBanco).map((id) => porId.get(id)).filter((e) => e !== undefined)
  const ids = lista.map((e) => e.prescrito.id)
  const seguintes = semanas.filter((s) => s.ordem > semana.ordem)
  const caminhoSemana = caminhoPrograma(programa.id, semana.ordem + 1)

  const sensores = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const voltar = () => (local.key === 'default' ? navegar(caminhoSemana) : navegar(-1))
  /** Fecha a folha só se ela ainda é a aberta (trocar de folha dispara o `onClose` da anterior). */
  const fechar = (tipo: Folha['tipo']) => setFolha((f) => (f?.tipo === tipo ? null : f))

  async function executar(acao: () => Promise<unknown>) {
    setErro(null)
    setAviso(null)
    try {
      await acao()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  function mover(novos: string[]) {
    setOrdemLocal(novos)
    void executar(() => reordenarExercicios(dia.id, novos))
  }

  function aoSoltar({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    mover(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))))
  }

  return (
    <Pagina
      titulo={dia.nome}
      voltar={<BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />}
      acao={
        <BotaoIcone
          icone={IconeMenu}
          rotulo="Opções do dia"
          onClick={() => setFolha({ tipo: 'menu' })}
        />
      }
    >
      <p className="-mt-2 text-sm text-texto-2">
        {programa.nome} · Semana {semana.ordem + 1}
        {semana.deload && ' (deload)'} ·{' '}
        {dia.diaSemana ? rotuloDiaSemana[dia.diaSemana] : 'Sem dia fixo'}
      </p>

      {aviso && (
        <p role="status" className="border-l-2 border-ouro py-1 pl-4 text-sm text-ouro">
          {aviso}
        </p>
      )}
      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      {lista.length === 0 ? (
        <EstadoVazio
          icone={IconeExercicios}
          titulo="Nenhum exercício"
          texto="Adicione os exercícios deste dia pela biblioteca."
        />
      ) : (
        <DndContext
          sensors={sensores}
          collisionDetection={closestCenter}
          modifiers={[soVertical]}
          onDragEnd={aoSoltar}
          accessibility={{
            screenReaderInstructions: {
              draggable:
                'Para mover, aperte espaço ou Enter, use as setas para cima e para baixo e aperte espaço ou Enter de novo. Esc cancela.',
            },
          }}
        >
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <ol aria-label="Exercícios do dia" className="-mx-4 flex flex-col">
              {lista.map((e, i) => (
                <LinhaExercicio
                  key={e.prescrito.id}
                  numero={i + 1}
                  prescrito={e.prescrito}
                  nome={e.exercicio?.nome ?? 'Exercício removido'}
                  exercicio={e.exercicio}
                  inicioGrupo={
                    e.prescrito.grupoSuperset !== null &&
                    lista[i - 1]?.prescrito.grupoSuperset !== e.prescrito.grupoSuperset
                  }
                  onAbrir={() => navegar(caminhoPrescricao(programa.id, dia.id, e.prescrito.id))}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      )}

      {lista.length > 1 && (
        <p className="-mt-2 text-sm text-texto-2">
          Arraste pela alça para mudar a ordem; toque num exercício para editar as séries ou a meta.
        </p>
      )}

      <Botao
        icone={IconeMais}
        larguraTotal
        onClick={() => navegar(`${caminhoDia(programa.id, dia.id)}/adicionar`)}
      >
        Adicionar exercícios
      </Botao>

      {/* Menu do dia */}
      <FolhaInferior
        aberta={folha?.tipo === 'menu'}
        onFechar={() => fechar('menu')}
        titulo={dia.nome}
      >
        <ul className="-mx-4 flex flex-col">
          <ItemMenu
            icone={IconeEditar}
            rotulo="Editar nome e dia da semana"
            onClick={() => setFolha({ tipo: 'editar' })}
          />
          <ItemMenu
            icone={IconeDuplicar}
            rotulo="Duplicar dia"
            descricao="Cria uma cópia nesta semana."
            onClick={() => {
              setFolha(null)
              void executar(async () => {
                const copia = await duplicarDia(dia.id)
                navegar(caminhoDia(programa.id, copia.id))
              })
            }}
          />
          {seguintes.length > 0 && (
            <ItemMenu
              icone={IconeCopiarSemanas}
              rotulo="Copiar para as semanas seguintes"
              descricao="Substitui este dia nas semanas que você escolher."
              onClick={() => setFolha({ tipo: 'copiar' })}
            />
          )}
          <ItemMenu
            icone={IconeRemover}
            rotulo="Remover dia"
            perigo
            onClick={() => setFolha({ tipo: 'remover' })}
          />
        </ul>
      </FolhaInferior>

      <FolhaDia
        key={`editar-${folha?.tipo === 'editar'}`}
        aberta={folha?.tipo === 'editar'}
        onFechar={() => fechar('editar')}
        titulo="Editar dia"
        rotuloBotao="Salvar"
        inicial={{ nome: dia.nome, diaSemana: dia.diaSemana }}
        usados={new Set(outrosDias.map((d) => d.diaSemana).filter((d) => d !== null))}
        onSalvar={(novos) => editarDia(dia.id, novos)}
      />

      <CopiarParaSemanas
        key={`copiar-${folha?.tipo === 'copiar'}`}
        aberta={folha?.tipo === 'copiar'}
        onFechar={() => fechar('copiar')}
        nomeDia={dia.nome}
        semanas={seguintes}
        onCopiar={(escolhidas) => {
          setFolha(null)
          void executar(async () => {
            await copiarDiaParaSemanas(
              dia.id,
              escolhidas.map((s) => s.id),
            )
            const numeros = escolhidas.map((s) => s.ordem + 1)
            setAviso(
              `Copiado para ${numeros.length === 1 ? 'a semana' : 'as semanas'} ${juntar(numeros.map(String))}.`,
            )
          })
        }}
      />

      <FolhaInferior
        aberta={folha?.tipo === 'remover'}
        onFechar={() => fechar('remover')}
        titulo={`Remover ${dia.nome}?`}
      >
        <p className="text-texto-2">
          O dia e {plural(exercicios.length, 'exercício', 'exercícios')} serão removidos desta
          semana. As outras semanas não mudam.
        </p>
        <div className="flex flex-col gap-2">
          <Botao
            variante="perigo"
            larguraTotal
            onClick={() => {
              setFolha(null)
              void executar(async () => {
                await removerDia(dia.id)
                navegar(caminhoSemana, { replace: true })
              })
            }}
          >
            Remover
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={() => setFolha(null)}>
            Cancelar
          </Botao>
        </div>
      </FolhaInferior>
    </Pagina>
  )
}

function LinhaExercicio({
  numero,
  prescrito,
  nome,
  exercicio,
  inicioGrupo,
  onAbrir,
}: {
  numero: number
  prescrito: ExercicioPrescrito
  nome: string
  exercicio: Exercicio | undefined
  inicioGrupo: boolean
  onAbrir: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: prescrito.id })
  const grupo = prescrito.grupoSuperset

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cx(
        'relative flex min-h-18 items-center border-borda/60 bg-fundo not-first:border-t',
        isDragging && 'z-10 bg-superficie shadow-lg shadow-black/50 ring-1 ring-ouro',
        // Exercícios do mesmo superset ficam colados, ligados pela barra lateral.
        grupo !== null && !inicioGrupo && 'border-t-borda/30',
      )}
    >
      {grupo !== null && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ouro" />}
      <button
        type="button"
        onClick={onAbrir}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-1 pl-4 text-left transition-colors active:bg-superficie lg:hover:bg-superficie/60"
      >
        <span className="numeros w-5 shrink-0 text-center text-sm font-semibold text-texto-2">
          {numero}
        </span>
        {/* Músculo em destaque; o equipamento vai como tag na linha do resumo (ADR-0033). */}
        <span className="flex size-10 shrink-0 items-center justify-center text-ouro">
          {exercicio?.aerobico ? (
            <IconeModalidade modalidade={exercicio.aerobico} tamanho={30} />
          ) : exercicio ? (
            <IconeMusculo grupo={exercicio.musculosPrimarios[0] ?? 'peito'} tamanho={40} />
          ) : (
            <IconeEquipamento equipamento="outro" tamanho={26} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          {grupo !== null && inicioGrupo && (
            <span className="mb-0.5 block text-xs font-semibold tracking-wide text-ouro uppercase">
              Superset {grupo}
            </span>
          )}
          <span className="block font-medium">{nome}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-texto-2">
            <span>
              {resumoPrescricao(prescrito, exercicio)}
              {grupo !== null && <span className="sr-only">, superset {grupo}</span>}
            </span>
            {exercicio && !exercicio.aerobico && (
              <TagEquipamento equipamento={exercicio.equipamento} />
            )}
          </span>
        </span>
      </button>
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Mover ${nome}`}
        className="flex w-12 shrink-0 cursor-grab touch-none items-center justify-center self-stretch text-texto-2 active:cursor-grabbing"
      >
        <IconeArrastar aria-hidden width={22} height={22} />
      </button>
    </li>
  )
}

function CopiarParaSemanas({
  aberta,
  onFechar,
  nomeDia,
  semanas,
  onCopiar,
}: {
  aberta: boolean
  onFechar: () => void
  nomeDia: string
  semanas: SemanaPrograma[]
  onCopiar: (escolhidas: SemanaPrograma[]) => void
}) {
  // Deload vem desmarcado: o normal é a semana leve ter menos séries (ADR-0029).
  const [marcadas, setMarcadas] = useState(
    () => new Set(semanas.filter((s) => !s.deload).map((s) => s.id)),
  )
  const escolhidas = semanas.filter((s) => marcadas.has(s.id))

  return (
    <FolhaInferior aberta={aberta} onFechar={onFechar} titulo="Copiar para as semanas seguintes">
      <p className="text-texto-2">
        O {nomeDia} das semanas marcadas será substituído por uma cópia deste dia, com os mesmos
        exercícios e séries.
      </p>
      <ul className="-mx-4 flex flex-col">
        {semanas.map((s) => {
          const marcada = marcadas.has(s.id)
          return (
            <li key={s.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={marcada}
                onClick={() =>
                  setMarcadas((atual) => {
                    const novo = new Set(atual)
                    if (marcada) novo.delete(s.id)
                    else novo.add(s.id)
                    return novo
                  })
                }
                className="flex min-h-12 w-full items-center gap-4 px-4 text-left active:bg-superficie-alta"
              >
                {marcada ? (
                  <IconeSelecionado aria-hidden width={24} height={24} className="text-ouro" />
                ) : (
                  <IconeNaoSelecionado
                    aria-hidden
                    width={24}
                    height={24}
                    className="text-texto-2"
                  />
                )}
                <span className="flex-1 font-medium">
                  Semana {s.ordem + 1}
                  {s.deload && <span className="font-normal text-texto-2"> · deload</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <Botao larguraTotal disabled={escolhidas.length === 0} onClick={() => onCopiar(escolhidas)}>
        {escolhidas.length === 0
          ? 'Marque ao menos uma semana'
          : `Copiar para ${plural(escolhidas.length, 'semana', 'semanas')}`}
      </Botao>
    </FolhaInferior>
  )
}
