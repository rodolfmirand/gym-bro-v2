import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { rotuloDiaSemana, type DiaTreino } from '@gymbro/shared'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  moverExercicioParaDia,
  reordenarExercicios,
  useExerciciosDaSemana,
  type ExercicioDoDia,
} from '../../dados/programas'
import { cx } from '../../ui/cx'
import { IconeArrastar, IconeMais } from '../../ui/icones'
import { caminhoDia, caminhoPrescricao, plural } from './caminhos'
import { resumoPrescricao } from './prescricao'

type Colunas = Record<string, string[]>

/**
 * Editor de PC (ADR-0055): os dias da semana lado a lado. Clicar num dia ou num exercício abre o painel à direita;
 * arrastar pela alça reordena no dia ou leva o exercício para outro dia.
 */
export function SemanaEmColunas({
  programaId,
  semanaId,
  dias,
  onErro,
}: {
  programaId: string
  semanaId: string
  dias: DiaTreino[]
  onErro: (mensagem: string | null) => void
}) {
  const navegar = useNavigate()
  const { diaId: diaAberto, prescritoId: exercicioAberto } = useParams()
  const exercicios = useExerciciosDaSemana(semanaId)

  const base: Colunas = Object.fromEntries(
    dias.map((d) => [d.id, (exercicios?.get(d.id) ?? []).map((e) => e.prescrito.id)]),
  )
  const chaveBase = JSON.stringify(base)
  // Posição mostrada durante o arrasto e enquanto o banco grava (sem isso o cartão pula de volta por um instante).
  const [local, setLocal] = useState<Colunas | null>(null)
  const [arrastado, setArrastado] = useState<string | null>(null)
  const origem = useRef<{ dia: string; ids: string[] } | null>(null)
  useEffect(() => setLocal(null), [chaveBase])

  const sensores = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  if (!exercicios) return null
  const colunas = local ?? base
  const porId = new Map([...exercicios.values()].flat().map((e) => [e.prescrito.id, e] as const))
  /** Dia em que o id está: o próprio dia (área da coluna) ou o dia do exercício. */
  const diaDe = (id: string, c: Colunas) =>
    id in c ? id : Object.keys(c).find((d) => c[d]?.includes(id))

  function aoComecar({ active }: DragStartEvent) {
    const id = String(active.id)
    const dia = diaDe(id, base)
    origem.current = dia ? { dia, ids: base[dia] ?? [] } : null
    setArrastado(id)
    setLocal(base)
  }

  /** Passar por cima de outro dia já move o cartão para lá, para mostrar onde ele vai cair. */
  function aoPassar({ active, over }: DragOverEvent) {
    if (!over) return
    const id = String(active.id)
    const alvo = String(over.id)
    setLocal((atual) => {
      const c = atual ?? base
      const de = diaDe(id, c)
      const para = diaDe(alvo, c)
      if (!de || !para || de === para) return atual
      const destino = [...(c[para] ?? [])]
      const indice = alvo in c ? destino.length : destino.indexOf(alvo)
      destino.splice(indice < 0 ? destino.length : indice, 0, id)
      return { ...c, [de]: (c[de] ?? []).filter((x) => x !== id), [para]: destino }
    })
  }

  function aoSoltar({ active, over }: DragEndEvent) {
    setArrastado(null)
    const id = String(active.id)
    const inicio = origem.current
    origem.current = null
    const dia = diaDe(id, colunas)
    if (!over || !inicio || !dia) return setLocal(null)
    let ids = colunas[dia] ?? []
    const alvo = String(over.id)
    if (alvo !== id && ids.includes(alvo)) ids = arrayMove(ids, ids.indexOf(id), ids.indexOf(alvo))
    const final = { ...colunas, [dia]: ids }

    const gravar =
      dia !== inicio.dia
        ? moverExercicioParaDia(id, dia, ids.indexOf(id))
        : ids.join() !== inicio.ids.join()
          ? reordenarExercicios(dia, ids)
          : null
    if (!gravar) return setLocal(null)
    setLocal(final)
    onErro(null)
    gravar
      .then(() => {
        // O exercício aberto no painel mudou de dia: o painel segue o exercício.
        if (dia !== inicio.dia && exercicioAberto === id)
          navegar(caminhoPrescricao(programaId, dia, id), { replace: true })
      })
      .catch((e: unknown) => {
        setLocal(null)
        onErro(e instanceof Error ? e.message : 'Não foi possível mover o exercício.')
      })
  }

  /** Nome do exercício ou do dia para os avisos do leitor de tela. */
  const nome = (id: string | number) => {
    const texto = String(id)
    const dia = dias.find((d) => d.id === texto)
    if (dia) return `fim de ${dia.nome}`
    const item = porId.get(texto)
    const diaDoItem = dias.find((d) => d.id === diaDe(texto, colunas))
    return `${item?.exercicio?.nome ?? 'exercício'}${diaDoItem ? ` em ${diaDoItem.nome}` : ''}`
  }

  const emArrasto = arrastado ? porId.get(arrastado) : undefined

  return (
    <DndContext
      sensors={sensores}
      collisionDetection={closestCorners}
      onDragStart={aoComecar}
      onDragOver={aoPassar}
      onDragEnd={aoSoltar}
      onDragCancel={() => {
        setArrastado(null)
        setLocal(null)
      }}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'Para mover, aperte espaço ou Enter, use as setas para escolher a posição, inclusive em outro dia, e aperte espaço ou Enter de novo. Esc cancela.',
        },
        announcements: {
          onDragStart: ({ active }) => `Movendo ${nome(active.id)}.`,
          onDragOver: ({ over }) => (over ? `Sobre ${nome(over.id)}.` : 'Fora dos dias.'),
          onDragEnd: ({ active, over }) =>
            over ? `${nome(active.id)}: solto.` : 'Solto fora dos dias, nada mudou.',
          onDragCancel: () => 'Movimento cancelado.',
        },
      }}
    >
      <div className="grid auto-cols-[minmax(15rem,1fr)] grid-flow-col gap-3 overflow-x-auto pb-2">
        {dias.map((d) => (
          <ColunaDia
            key={d.id}
            dia={d}
            ids={colunas[d.id] ?? []}
            porId={porId}
            aberto={diaAberto === d.id && !exercicioAberto}
            exercicioAberto={exercicioAberto}
            onAbrirDia={() => navegar(caminhoDia(programaId, d.id))}
            onAbrirExercicio={(p) => navegar(caminhoPrescricao(programaId, d.id, p))}
            onAdicionar={() => navegar(`${caminhoDia(programaId, d.id)}/adicionar`)}
          />
        ))}
      </div>
      <DragOverlay>{emArrasto && <Cartao item={emArrasto} flutuando />}</DragOverlay>
    </DndContext>
  )
}

function ColunaDia({
  dia,
  ids,
  porId,
  aberto,
  exercicioAberto,
  onAbrirDia,
  onAbrirExercicio,
  onAdicionar,
}: {
  dia: DiaTreino
  ids: string[]
  porId: Map<string, ExercicioDoDia>
  aberto: boolean
  exercicioAberto: string | undefined
  onAbrirDia: () => void
  onAbrirExercicio: (prescritoId: string) => void
  onAdicionar: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: dia.id })
  const itens = ids.map((id) => porId.get(id)).filter((e) => e !== undefined)

  return (
    <section
      aria-label={dia.nome}
      className={cx(
        'flex min-w-0 flex-col rounded-2xl border bg-superficie',
        aberto ? 'border-ouro' : 'border-borda',
      )}
    >
      <button
        type="button"
        onClick={onAbrirDia}
        aria-current={aberto || undefined}
        className="flex min-h-14 flex-col justify-center rounded-t-2xl px-4 py-2 text-left hover:bg-superficie-alta"
      >
        <span className="font-semibold">{dia.nome}</span>
        <span className="text-sm text-texto-2">
          {dia.diaSemana ? rotuloDiaSemana[dia.diaSemana] : 'Sem dia fixo'} ·{' '}
          {plural(itens.length, 'exercício', 'exercícios')}
        </span>
      </button>

      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol
          ref={setNodeRef}
          aria-label={`Exercícios de ${dia.nome}`}
          className={cx(
            'flex min-h-20 flex-1 flex-col gap-2 border-t border-borda p-2',
            isOver && 'bg-ouro/5',
          )}
        >
          {itens.map((e, i) => (
            <ItemArrastavel
              key={e.prescrito.id}
              item={e}
              inicioGrupo={
                e.prescrito.grupoSuperset !== null &&
                itens[i - 1]?.prescrito.grupoSuperset !== e.prescrito.grupoSuperset
              }
              aberto={exercicioAberto === e.prescrito.id}
              onAbrir={() => onAbrirExercicio(e.prescrito.id)}
            />
          ))}
          {itens.length === 0 && (
            <li className="flex flex-1 items-center justify-center px-2 py-4 text-center text-sm text-texto-2">
              Solte um exercício aqui ou adicione pela biblioteca.
            </li>
          )}
        </ol>
      </SortableContext>

      <button
        type="button"
        onClick={onAdicionar}
        className="flex min-h-11 items-center justify-center gap-2 rounded-b-2xl border-t border-borda text-sm font-medium text-ouro hover:bg-superficie-alta"
      >
        <IconeMais aria-hidden width={18} height={18} />
        Exercício
      </button>
    </section>
  )
}

function ItemArrastavel({
  item,
  inicioGrupo,
  aberto,
  onAbrir,
}: {
  item: ExercicioDoDia
  inicioGrupo: boolean
  aberto: boolean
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
  } = useSortable({ id: item.prescrito.id })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cx(isDragging && 'opacity-30')}
    >
      <Cartao
        item={item}
        inicioGrupo={inicioGrupo}
        aberto={aberto}
        onAbrir={onAbrir}
        alca={
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Mover ${item.exercicio?.nome ?? 'exercício'}`}
            className="flex w-11 shrink-0 cursor-grab touch-none items-center justify-center self-stretch rounded-r-xl text-texto-2 hover:text-texto active:cursor-grabbing"
          >
            <IconeArrastar aria-hidden width={20} height={20} />
          </button>
        }
      />
    </li>
  )
}

function Cartao({
  item: { prescrito, exercicio },
  inicioGrupo = false,
  aberto = false,
  flutuando = false,
  onAbrir,
  alca,
}: {
  item: ExercicioDoDia
  inicioGrupo?: boolean
  aberto?: boolean
  flutuando?: boolean
  onAbrir?: () => void
  alca?: ReactNode
}) {
  const grupo = prescrito.grupoSuperset
  return (
    <div
      className={cx(
        'relative flex overflow-hidden rounded-xl border bg-superficie-alta',
        aberto ? 'border-ouro' : 'border-borda',
        flutuando && 'shadow-xl shadow-black/60 ring-1 ring-ouro',
      )}
    >
      {grupo !== null && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ouro" />}
      <button
        type="button"
        onClick={onAbrir}
        aria-current={aberto || undefined}
        className="min-w-0 flex-1 py-2.5 pr-1 pl-3 text-left hover:bg-borda/40"
      >
        {grupo !== null && inicioGrupo && (
          <span className="block text-xs font-semibold tracking-wide text-ouro uppercase">
            Superset {grupo}
          </span>
        )}
        <span className="block font-medium">{exercicio?.nome ?? 'Exercício removido'}</span>
        <span className="block text-sm text-texto-2">
          {resumoPrescricao(prescrito, exercicio)}
          {grupo !== null && <span className="sr-only">, superset {grupo}</span>}
        </span>
      </button>
      {alca ?? (
        <span className="flex w-11 shrink-0 items-center justify-center text-texto-2">
          <IconeArrastar aria-hidden width={20} height={20} />
        </span>
      )}
    </div>
  )
}
