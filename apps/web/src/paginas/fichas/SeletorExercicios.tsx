import { rotuloGrupoMuscular, type Exercicio, type GrupoMuscular } from '@gymbro/shared'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { adicionarExercicios, useEditorDia } from '../../dados/programas'
import { Pagina } from '../../layout/Pagina'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { classeLinha, classeLista, Selo } from '../../ui/componentes/Lista'
import { cx } from '../../ui/cx'
import { IconeEquipamento } from '../../ui/IconeEquipamento'
import { IconeModalidade } from '../../ui/IconeModalidade'
import {
  IconeBusca,
  IconeExercicios,
  IconeFichas,
  IconeLimpar,
  IconeMais,
  IconeNaoSelecionado,
  IconeSelecionado,
  IconeVoltar,
} from '../../ui/icones'
import { AbasTipo } from '../exercicios/AbasTipo'
import { filtrarExercicios, separarPorTipo, type TipoExercicio } from '../exercicios/busca'
import { descricaoExercicio, useExercicios } from '../exercicios/dados'
import { caminhoDia } from './caminhos'

const grupos = Object.keys(rotuloGrupoMuscular) as GrupoMuscular[]
const ehGrupo = (g: string | null): g is GrupoMuscular => g !== null && g in rotuloGrupoMuscular

/**
 * Escolher exercícios da biblioteca para um dia (S2.2, ADR-0029): busca e grade de grupos como na biblioteca
 * (ADR-0025), marcando vários para adicionar de uma vez, na ordem em que foram marcados.
 */
export function SeletorExercicios() {
  const { id = '', diaId } = useParams()
  const navegar = useNavigate()
  const dados = useEditorDia(diaId)

  if (dados === undefined) return null
  if (dados === null)
    return (
      <Pagina titulo="Adicionar exercícios">
        <EstadoVazio
          icone={IconeFichas}
          titulo="Dia não encontrado"
          texto="Ele pode ter sido removido."
          acao={<Botao onClick={() => navegar('/fichas')}>Ver fichas</Botao>}
        />
      </Pagina>
    )

  const { dia } = dados
  return (
    <SeletorBase
      subtitulo={`Para ${dia.nome}`}
      jaUsados={new Set(dados.exercicios.map((e) => e.prescrito.exercicioId))}
      rotuloJaUsado="Já no dia"
      caminhoSaida={caminhoDia(id, dia.id)}
      onAdicionar={(escolhidos) => adicionarExercicios(dia.id, escolhidos)}
      semAerobicos
    />
  )
}

type PropsBase = {
  subtitulo: string
  /** Exercícios que já estão no destino: ganham um selo, mas podem ser escolhidos de novo. */
  jaUsados: Set<string>
  rotuloJaUsado: string
  /** Para onde voltar quando o seletor foi aberto direto pelo endereço (sem histórico). */
  caminhoSaida: string
  onAdicionar: (escolhidos: Exercicio[]) => Promise<unknown>
  /** A ficha ainda não aceita aeróbicos (ADR-0068). */
  semAerobicos?: boolean
}

/** O seletor em si, usado pela ficha (S2.2) e pelo treino em andamento (S3.2, ADR-0038). */
export function SeletorBase({
  subtitulo,
  jaUsados,
  rotuloJaUsado,
  caminhoSaida,
  onAdicionar,
  semAerobicos = false,
}: PropsBase) {
  const navegar = useNavigate()
  const local = useLocation()
  const [parametros, setParametros] = useSearchParams()
  const todos = useExercicios()
  const exercicios = useMemo(
    () => (semAerobicos ? todos?.filter((e) => !e.aerobico) : todos),
    [todos, semAerobicos],
  )
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState<TipoExercicio>('musculacao')
  const [marcados, setMarcados] = useState<string[]>([])
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const parametroGrupo = parametros.get('grupo')
  const grupo = ehGrupo(parametroGrupo) ? parametroGrupo : null
  const buscando = texto.trim() !== ''
  // Músculo aberto na tela: a busca e a aba Aeróbico passam na frente dele.
  const aberto = buscando || tipo === 'aerobico' ? null : grupo

  const resultado = useMemo(
    () =>
      separarPorTipo(
        exercicios
          ? filtrarExercicios(exercicios, { texto, grupo: aberto, equipamento: null })
          : [],
      ),
    [exercicios, texto, aberto],
  )

  const contagem = useMemo(() => {
    const porGrupo = new Map<GrupoMuscular, number>()
    const visiveis = exercicios
      ? filtrarExercicios(exercicios, { texto: '', grupo: null, equipamento: null })
      : []
    for (const e of visiveis)
      for (const m of e.musculosPrimarios) porGrupo.set(m, (porGrupo.get(m) ?? 0) + 1)
    return porGrupo
  }, [exercicios])

  if (exercicios === undefined) return null

  const sairDoSeletor = () =>
    local.key === 'default' ? navegar(caminhoSaida, { replace: true }) : navegar(-1)
  // Dentro de um grupo, voltar leva à grade; na grade, sai do seletor.
  const voltar = () => (grupo ? navegar(-1) : sairDoSeletor())

  const alternar = (exercicioId: string) =>
    setMarcados((atual) =>
      atual.includes(exercicioId)
        ? atual.filter((x) => x !== exercicioId)
        : [...atual, exercicioId],
    )

  async function adicionar() {
    const porId = new Map(exercicios?.map((e) => [e.id, e]))
    const escolhidos = marcados.map((m) => porId.get(m)).filter((e) => e !== undefined)
    setSalvando(true)
    try {
      await onAdicionar(escolhidos)
      // Volta sem deixar o seletor (nem o grupo aberto) no histórico.
      const passos = grupo ? -2 : -1
      if (local.key === 'default') navegar(caminhoSaida, { replace: true })
      else navegar(passos)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível adicionar.')
      setSalvando(false)
    }
  }

  return (
    <Pagina
      titulo={aberto ? rotuloGrupoMuscular[aberto] : 'Adicionar exercícios'}
      voltar={<BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />}
    >
      <p className="-mt-2 text-sm text-texto-2">{subtitulo}</p>
      <div className="relative">
        <label htmlFor="busca-seletor" className="sr-only">
          Buscar exercício
        </label>
        <IconeBusca
          aria-hidden
          width={20}
          height={20}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-texto-2"
        />
        <input
          id="busca-seletor"
          type="search"
          inputMode="search"
          autoComplete="off"
          placeholder="Buscar exercício"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="h-12 w-full rounded-xl bg-superficie pr-12 pl-12 text-base placeholder:text-texto-2/70 focus:ring-1 focus:ring-ouro/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {texto && (
          <button
            type="button"
            aria-label="Limpar busca"
            onClick={() => setTexto('')}
            className="absolute top-0 right-0 flex size-12 items-center justify-center text-texto-2"
          >
            <IconeLimpar aria-hidden width={20} height={20} />
          </button>
        )}
      </div>

      {!semAerobicos && !aberto && <AbasTipo tipo={tipo} onMudar={setTipo} />}

      {!buscando && !aberto && tipo === 'musculacao' ? (
        <ul aria-label="Grupos musculares" className="grid grid-cols-3 gap-2">
          {grupos.map((g) => (
            <li key={g}>
              <button
                type="button"
                onClick={() => setParametros({ grupo: g })}
                className="flex h-full w-full flex-col items-center gap-1 rounded-2xl bg-superficie px-2 pt-3 pb-2.5 text-center transition-colors active:bg-superficie-alta lg:hover:bg-superficie-alta/60"
              >
                <IconeMusculo grupo={g} tamanho={64} />
                <span className="text-sm leading-tight font-medium">{rotuloGrupoMuscular[g]}</span>
                <span className="numeros text-xs text-texto-2">{contagem.get(g) ?? 0}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : resultado[tipo].length === 0 ? (
        <EstadoVazio
          icone={IconeExercicios}
          titulo="Nenhum exercício encontrado"
          texto={semAerobicos ? 'Tente outro nome.' : 'Tente outro nome ou veja a outra aba.'}
        />
      ) : (
        <ul aria-label="Exercícios" className={classeLista}>
          {resultado[tipo].map((e) => (
            <OpcaoExercicio
              key={e.id}
              exercicio={e}
              posicao={marcados.indexOf(e.id) + 1}
              jaUsado={jaUsados.has(e.id) ? rotuloJaUsado : null}
              onAlternar={() => alternar(e.id)}
            />
          ))}
        </ul>
      )}

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      {/* Aparece ao marcar o primeiro; fica acima da barra de navegação enquanto a lista rola. */}
      {marcados.length > 0 && (
        <div className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 mt-auto">
          <Botao
            icone={IconeMais}
            larguraTotal
            disabled={salvando}
            onClick={() => void adicionar()}
            className="shadow-lg shadow-black/60"
          >
            Adicionar {marcados.length} {marcados.length === 1 ? 'exercício' : 'exercícios'}
          </Botao>
        </div>
      )}
    </Pagina>
  )
}

function OpcaoExercicio({
  exercicio,
  posicao,
  jaUsado,
  onAlternar,
}: {
  exercicio: Exercicio
  /** 1, 2, 3… na ordem em que foi marcado; 0 se não está marcado. */
  posicao: number
  /** Selo de "já está no destino" ("Já no dia", "Já no treino"); `null` = sem selo. */
  jaUsado: string | null
  onAlternar: () => void
}) {
  const marcado = posicao > 0
  return (
    <li>
      <button
        type="button"
        role="checkbox"
        aria-checked={marcado}
        onClick={onAlternar}
        className={cx(classeLinha, marcado && 'bg-ouro/10 lg:hover:bg-ouro/15')}
      >
        <span className="shrink-0 text-ouro">
          {exercicio.aerobico ? (
            <IconeModalidade modalidade={exercicio.aerobico} tamanho={26} />
          ) : (
            <IconeEquipamento equipamento={exercicio.equipamento} tamanho={26} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium">
            {exercicio.nome}
            {jaUsado && (
              <span className="ml-2 align-middle">
                <Selo tom="neutro">{jaUsado}</Selo>
              </span>
            )}
          </span>
          <span className="block text-sm text-texto-2">{descricaoExercicio(exercicio)}</span>
        </span>
        {marcado ? (
          <span className="relative flex size-7 shrink-0 items-center justify-center">
            <IconeSelecionado aria-hidden width={28} height={28} className="text-ouro" />
            <span className="sr-only">, {posicao}º marcado</span>
          </span>
        ) : (
          <IconeNaoSelecionado
            aria-hidden
            width={28}
            height={28}
            className="shrink-0 text-texto-2"
          />
        )}
      </button>
    </li>
  )
}
