import { GrupoMuscular, rotuloGrupoMuscular } from '@gymbro/shared'
import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Pagina } from '../../layout/Pagina'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import {
  IconeArquivar,
  IconeAvancar,
  IconeBusca,
  IconeExercicios,
  IconeLimpar,
  IconeMais,
  IconeVoltar,
} from '../../ui/icones'
import { AbasTipo } from './AbasTipo'
import { abaComResultado, filtrarExercicios, separarPorTipo, type TipoExercicio } from './busca'
import { caminhoGrupo, useExercicios } from './dados'
import { ListaDeExercicios } from './ItemExercicio'

const grupos = Object.keys(rotuloGrupoMuscular) as GrupoMuscular[]

/**
 * Biblioteca de exercícios (S1.4, ADR-0025): abas de musculação, com a grade de grupos musculares, e de aeróbico,
 * com a lista (ADR-0068). A busca por nome procura em todos os grupos da aba.
 */
export function ListaExercicios() {
  const navegar = useNavigate()
  const [parametros, setParametros] = useSearchParams()
  const texto = parametros.get('q') ?? ''
  const tipo: TipoExercicio = parametros.get('aba') === 'aerobico' ? 'aerobico' : 'musculacao'
  const exercicios = useExercicios()

  const contagem = useMemo(() => {
    const visiveis = exercicios
      ? filtrarExercicios(exercicios, { texto: '', grupo: null, equipamento: null })
      : []
    const porGrupo = new Map<GrupoMuscular, number>()
    for (const e of visiveis)
      for (const m of e.musculosPrimarios) porGrupo.set(m, (porGrupo.get(m) ?? 0) + 1)
    return porGrupo
  }, [exercicios])

  const resultado = useMemo(
    () =>
      separarPorTipo(
        exercicios ? filtrarExercicios(exercicios, { texto, grupo: null, equipamento: null }) : [],
      ),
    [exercicios, texto],
  )

  const aba = texto.trim() ? abaComResultado(tipo, resultado) : tipo
  const arquivados = exercicios?.filter((e) => e.deletedAt === null && e.arquivado).length ?? 0

  // A busca e a aba ficam no endereço: voltar do detalhe mantém as duas.
  const mudar = (q: string, aba: TipoExercicio) =>
    setParametros({ ...(q && { q }), ...(aba === 'aerobico' && { aba }) }, { replace: true })
  const buscar = (valor: string) => mudar(valor, tipo)

  return (
    <Pagina
      titulo="Exercícios"
      voltar={
        <BotaoIcone
          icone={IconeVoltar}
          rotulo="Voltar para Fichas"
          fantasma
          onClick={() => navegar('/fichas')}
        />
      }
      acao={
        <BotaoIcone
          icone={IconeMais}
          rotulo={tipo === 'aerobico' ? 'Novo aeróbico' : 'Novo exercício'}
          destaque
          onClick={() =>
            navegar(tipo === 'aerobico' ? '/exercicios/novo?grupo=aerobico' : '/exercicios/novo')
          }
        />
      }
    >
      <div className="relative">
        <label htmlFor="busca-exercicio" className="sr-only">
          Buscar exercício
        </label>
        <IconeBusca
          aria-hidden
          width={20}
          height={20}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-texto-2"
        />
        <input
          id="busca-exercicio"
          type="search"
          inputMode="search"
          autoComplete="off"
          placeholder="Buscar exercício"
          value={texto}
          onChange={(e) => buscar(e.target.value)}
          className="h-12 w-full rounded-xl bg-superficie pr-12 pl-12 text-base placeholder:text-texto-2/70 focus:ring-1 focus:ring-ouro/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {texto && (
          <button
            type="button"
            aria-label="Limpar busca"
            onClick={() => buscar('')}
            className="absolute top-0 right-0 flex size-12 items-center justify-center text-texto-2"
          >
            <IconeLimpar aria-hidden width={20} height={20} />
          </button>
        )}
      </div>

      {exercicios && <AbasTipo tipo={aba} onMudar={(novo) => mudar(texto, novo)} />}

      {exercicios === undefined ? null : texto.trim() || tipo === 'aerobico' ? (
        resultado[aba].length === 0 ? (
          <EstadoVazio
            icone={IconeExercicios}
            titulo="Nenhum exercício encontrado"
            texto="Tente outro nome."
          />
        ) : (
          <ListaDeExercicios exercicios={resultado[aba]} todos={exercicios} />
        )
      ) : (
        <ul aria-label="Grupos musculares" className="grid grid-cols-3 gap-2">
          {grupos.map((g) => (
            <li key={g}>
              <Link
                to={caminhoGrupo(g)}
                className="flex h-full flex-col items-center gap-1 rounded-2xl bg-superficie px-2 pt-3 pb-2.5 text-center transition-colors active:bg-superficie-alta lg:hover:bg-superficie-alta/60"
              >
                <IconeMusculo grupo={g} tamanho={64} />
                <span className="text-sm leading-tight font-medium">{rotuloGrupoMuscular[g]}</span>
                <span className="numeros text-xs text-texto-2">{contagem.get(g) ?? 0}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!texto.trim() && arquivados > 0 && (
        <Link
          to="/exercicios/arquivados"
          className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-texto-2 active:bg-superficie"
        >
          <IconeArquivar aria-hidden width={20} height={20} />
          <span className="flex-1">Arquivados ({arquivados})</span>
          <IconeAvancar aria-hidden width={20} height={20} />
        </Link>
      )}
    </Pagina>
  )
}
