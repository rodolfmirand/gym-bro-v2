import {
  Equipamento,
  GrupoMuscular,
  rotuloEquipamento,
  ModalidadeAerobica,
  rotuloGrupoMuscular,
  rotuloModalidade,
  rotuloModoCarga,
  type Exercicio,
  type ModoCarga,
} from '@gymbro/shared'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { repositorio } from '../../dados/repositorio'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Chip } from '../../ui/componentes/Chip'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { cx } from '../../ui/cx'
import { IconeEquipamento } from '../../ui/IconeEquipamento'
import { IconeModalidade } from '../../ui/IconeModalidade'
import { IconeExercicios, IconeFechar } from '../../ui/icones'
import { normalizar } from './busca'
import { caminhoExercicio, explicacaoModo, useExercicios } from './dados'

const grupos = Object.keys(rotuloGrupoMuscular) as GrupoMuscular[]
const equipamentos = Object.keys(rotuloEquipamento) as Equipamento[]
const modalidades = ModalidadeAerobica.options
const modos = Object.keys(rotuloModoCarga) as ModoCarga[]

/** Modo de carga sugerido pelo equipamento: halteres são anotados por lado (ADR-0024). */
const modoDoEquipamento = (q: Equipamento): ModoCarga => (q === 'halteres' ? 'por_lado' : 'total')

type Valores = {
  nome: string
  /** O tipo não muda depois de criado (ADR-0068). */
  ehAerobico: boolean
  aerobico: ModalidadeAerobica | null
  primarios: GrupoMuscular[]
  secundarios: GrupoMuscular[]
  equipamento: Equipamento | null
  modo: ModoCarga
  /** O usuário escolheu o modo: trocar o equipamento não muda mais o modo. */
  modoEscolhido: boolean
  notas: string
}

type Erros = Partial<Record<'nome' | 'primarios' | 'equipamento' | 'aerobico', string>>

/**
 * Criar ou editar exercício próprio (S1.5, ADR-0027).
 * `/exercicios/novo?grupo=…` começa com o grupo; `?variacaoDe=…` copia músculos, equipamento e modo da origem.
 * `/exercicios/:id/editar` edita um exercício do usuário.
 */
export function FormularioExercicio() {
  const exercicios = useExercicios()
  const { id } = useParams()

  if (exercicios === undefined) return null
  const editando = id ? exercicios.find((e) => e.id === id && e.deletedAt === null) : undefined
  if (id && (!editando || editando.origem !== 'usuario')) {
    return <NaoEditavel />
  }
  // `key` recria o formulário com os valores iniciais certos ao trocar de exercício.
  return <Formulario key={id ?? 'novo'} exercicios={exercicios} editando={editando} />
}

function NaoEditavel() {
  const navegar = useNavigate()
  return (
    <Pagina titulo="Editar exercício">
      <EstadoVazio
        icone={IconeExercicios}
        titulo="Este exercício não pode ser editado"
        texto="Só os exercícios que você criou podem ser editados. Para mudar um da biblioteca, crie uma variação."
        acao={<Botao onClick={() => navegar('/exercicios')}>Ver exercícios</Botao>}
      />
    </Pagina>
  )
}

function Formulario({ exercicios, editando }: { exercicios: Exercicio[]; editando?: Exercicio }) {
  const navegar = useNavigate()
  const local = useLocation()
  const [parametros] = useSearchParams()

  // Variação: na edição, a do próprio exercício; na criação, a do endereço. Variação de variação vira variação
  // do mesmo principal, para a ligação ter um nível só (ADR-0027).
  const origem = editando
    ? undefined
    : exercicios.find((e) => e.id === parametros.get('variacaoDe') && e.deletedAt === null)
  const idPrincipal = editando
    ? editando.variacaoDeId
    : (origem?.variacaoDeId ?? origem?.id ?? null)
  const principal = exercicios.find((e) => e.id === idPrincipal)

  const [valores, setValores] = useState<Valores>(() => {
    if (editando)
      return {
        nome: editando.nome,
        ehAerobico: editando.aerobico !== null,
        aerobico: editando.aerobico,
        primarios: editando.musculosPrimarios,
        secundarios: editando.musculosSecundarios,
        equipamento: editando.equipamento,
        modo: editando.modoCargaPadrao,
        modoEscolhido: true,
        notas: editando.notas,
      }
    if (origem)
      return {
        nome: '',
        ehAerobico: origem.aerobico !== null,
        aerobico: origem.aerobico,
        primarios: origem.musculosPrimarios,
        secundarios: origem.musculosSecundarios,
        equipamento: origem.equipamento,
        modo: origem.modoCargaPadrao,
        modoEscolhido: true,
        notas: '',
      }
    const grupo = GrupoMuscular.safeParse(parametros.get('grupo'))
    return {
      nome: '',
      ehAerobico: parametros.get('grupo') === 'aerobico',
      aerobico: null,
      primarios: grupo.success ? [grupo.data] : [],
      secundarios: [],
      equipamento: null,
      modo: 'total',
      modoEscolhido: false,
      notas: '',
    }
  })
  const [erros, setErros] = useState<Erros>({})
  const [salvando, setSalvando] = useState(false)
  const [falha, setFalha] = useState<string | null>(null)

  const mudar = (parcial: Partial<Valores>) => setValores((v) => ({ ...v, ...parcial }))

  function alternarPrimario(g: GrupoMuscular) {
    setValores((v) =>
      v.primarios.includes(g)
        ? { ...v, primarios: v.primarios.filter((m) => m !== g) }
        : // Um músculo não pode ser principal e secundário ao mesmo tempo.
          {
            ...v,
            primarios: [...v.primarios, g],
            secundarios: v.secundarios.filter((m) => m !== g),
          },
    )
    setErros((e) => ({ ...e, primarios: undefined }))
  }

  function alternarSecundario(g: GrupoMuscular) {
    setValores((v) => ({
      ...v,
      secundarios: v.secundarios.includes(g)
        ? v.secundarios.filter((m) => m !== g)
        : [...v.secundarios, g],
    }))
  }

  function escolherEquipamento(q: Equipamento) {
    setValores((v) => ({
      ...v,
      equipamento: q,
      modo: v.modoEscolhido ? v.modo : modoDoEquipamento(q),
    }))
    setErros((e) => ({ ...e, equipamento: undefined }))
  }

  function validar(): Erros {
    const novos: Erros = {}
    const nome = valores.nome.trim()
    if (!nome) novos.nome = 'Dê um nome ao exercício.'
    else if (
      exercicios.some(
        (e) =>
          e.deletedAt === null && e.id !== editando?.id && normalizar(e.nome) === normalizar(nome),
      )
    )
      novos.nome = 'Já existe um exercício com esse nome.'
    if (valores.ehAerobico) {
      if (!valores.aerobico) novos.aerobico = 'Escolha a modalidade.'
      return novos
    }
    if (valores.primarios.length === 0) novos.primarios = 'Escolha pelo menos um músculo principal.'
    if (!valores.equipamento) novos.equipamento = 'Escolha o equipamento.'
    return novos
  }

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    const novos = validar()
    setErros(novos)
    const { ehAerobico } = valores
    const equipamento = ehAerobico ? 'outro' : valores.equipamento
    if (Object.keys(novos).length > 0 || !equipamento) return

    const dados = {
      nome: valores.nome.trim(),
      aerobico: ehAerobico ? valores.aerobico : null,
      musculosPrimarios: ehAerobico ? [] : valores.primarios,
      musculosSecundarios: ehAerobico ? [] : valores.secundarios,
      equipamento,
      modoCargaPadrao: ehAerobico ? ('total' as const) : valores.modo,
      notas: valores.notas.trim(),
    }
    setSalvando(true)
    setFalha(null)
    try {
      const salvo = editando
        ? await repositorio.editar('exercicios', editando.id, dados)
        : await repositorio.criar('exercicios', {
            ...dados,
            variacaoDeId: idPrincipal,
            origem: 'usuario',
            arquivado: false,
          })
      // `replace`: voltar do detalhe não reabre o formulário.
      navegar(caminhoExercicio(salvo.id), { replace: true })
    } catch {
      setFalha('Não deu para salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  const cancelar = () => (local.key === 'default' ? navegar('/exercicios') : navegar(-1))
  const titulo = editando ? 'Editar exercício' : principal ? 'Nova variação' : 'Novo exercício'
  const secundariosPossiveis = grupos.filter((g) => !valores.primarios.includes(g))

  return (
    <Pagina
      titulo={titulo}
      voltar={<BotaoIcone icone={IconeFechar} rotulo="Cancelar" onClick={cancelar} />}
    >
      <form onSubmit={salvar} noValidate className="flex flex-col gap-6">
        {principal && (
          <p className="rounded-xl bg-superficie px-4 py-3 text-texto-2">
            Variação de <span className="font-medium text-texto">{principal.nome}</span>
          </p>
        )}

        <Campo titulo="Nome" htmlFor="nome-exercicio" erro={erros.nome}>
          <input
            id="nome-exercicio"
            value={valores.nome}
            onChange={(e) => {
              mudar({ nome: e.target.value })
              setErros((er) => ({ ...er, nome: undefined }))
            }}
            maxLength={80}
            autoComplete="off"
            autoCapitalize="sentences"
            placeholder={
              principal
                ? principal.aerobico
                  ? `Ex.: ${principal.nome} leve`
                  : `Ex.: ${principal.nome} com pausa`
                : valores.ehAerobico
                  ? 'Ex.: Corrida na praia'
                  : 'Ex.: Supino com corrente'
            }
            aria-invalid={Boolean(erros.nome)}
            className={cx(
              'h-12 w-full rounded-xl bg-superficie px-4 text-base placeholder:text-texto-2/70 focus:outline-none',
              erros.nome ? 'ring-1 ring-alerta' : 'focus:ring-1 focus:ring-ouro/60',
            )}
          />
        </Campo>

        {!editando && !principal && (
          <Campo titulo="Tipo">
            <div role="group" aria-label="Tipo" className="grid grid-cols-2 gap-2">
              <Chip
                ativo={!valores.ehAerobico}
                onClick={() => mudar({ ehAerobico: false })}
                className="justify-center"
              >
                Musculação
              </Chip>
              <Chip
                ativo={valores.ehAerobico}
                onClick={() => mudar({ ehAerobico: true })}
                className="justify-center"
              >
                Aeróbico
              </Chip>
            </div>
          </Campo>
        )}

        {valores.ehAerobico ? (
          <Campo
            titulo="Modalidade"
            dica="Define os dados do registro, como distância, inclinação ou nível."
            erro={erros.aerobico}
          >
            <div role="group" aria-label="Modalidade" className="flex flex-wrap gap-2">
              {modalidades.map((m) => (
                <Chip
                  key={m}
                  ativo={valores.aerobico === m}
                  onClick={() => {
                    mudar({ aerobico: m })
                    setErros((e) => ({ ...e, aerobico: undefined }))
                  }}
                >
                  <IconeModalidade modalidade={m} tamanho={18} className="-ml-1" />
                  {rotuloModalidade[m]}
                </Chip>
              ))}
            </div>
          </Campo>
        ) : (
          <>
            <Campo titulo="Músculos principais" erro={erros.primarios}>
              <div role="group" aria-label="Músculos principais" className="flex flex-wrap gap-2">
                {grupos.map((g) => (
                  <Chip
                    key={g}
                    ativo={valores.primarios.includes(g)}
                    onClick={() => alternarPrimario(g)}
                  >
                    {rotuloGrupoMuscular[g]}
                  </Chip>
                ))}
              </div>
            </Campo>

            <Campo
              titulo="Músculos secundários"
              dica="Opcional. Contam meia série no volume semanal."
            >
              <div role="group" aria-label="Músculos secundários" className="flex flex-wrap gap-2">
                {secundariosPossiveis.map((g) => (
                  <Chip
                    key={g}
                    ativo={valores.secundarios.includes(g)}
                    onClick={() => alternarSecundario(g)}
                  >
                    {rotuloGrupoMuscular[g]}
                  </Chip>
                ))}
              </div>
            </Campo>

            <Campo titulo="Equipamento" erro={erros.equipamento}>
              <div role="group" aria-label="Equipamento" className="flex flex-wrap gap-2">
                {equipamentos.map((q) => (
                  <Chip
                    key={q}
                    ativo={valores.equipamento === q}
                    onClick={() => escolherEquipamento(q)}
                  >
                    <IconeEquipamento equipamento={q} tamanho={18} className="-ml-1" />
                    {rotuloEquipamento[q]}
                  </Chip>
                ))}
              </div>
            </Campo>

            <Campo titulo="Como anotar a carga" dica={explicacaoModo[valores.modo]}>
              <div
                role="radiogroup"
                aria-label="Como anotar a carga"
                className="grid grid-cols-3 gap-1 rounded-xl bg-superficie p-1"
              >
                {modos.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={valores.modo === m}
                    onClick={() => mudar({ modo: m, modoEscolhido: true })}
                    className={cx(
                      'min-h-11 rounded-lg text-sm font-medium transition-colors',
                      valores.modo === m
                        ? 'bg-ouro text-fundo'
                        : 'text-texto active:bg-superficie-alta',
                    )}
                  >
                    {rotuloModoCarga[m]}
                  </button>
                ))}
              </div>
            </Campo>
          </>
        )}

        <Campo
          titulo="Notas"
          htmlFor="notas-exercicio"
          dica="Opcional: pegada, ajuste do aparelho, cuidados."
        >
          <textarea
            id="notas-exercicio"
            value={valores.notas}
            onChange={(e) => mudar({ notas: e.target.value })}
            maxLength={500}
            rows={3}
            className="w-full rounded-xl bg-superficie px-4 py-3 text-base focus:ring-1 focus:ring-ouro/60 focus:outline-none"
          />
        </Campo>

        {falha && (
          <p role="alert" className="text-alerta">
            {falha}
          </p>
        )}

        <Botao type="submit" larguraTotal disabled={salvando}>
          {editando ? 'Salvar alterações' : 'Criar exercício'}
        </Botao>
      </form>
    </Pagina>
  )
}

function Campo({
  titulo,
  htmlFor,
  dica,
  erro,
  children,
}: {
  titulo: string
  htmlFor?: string
  dica?: string
  erro?: string
  children: ReactNode
}) {
  const classeTitulo = 'text-xs font-semibold tracking-wider text-texto-2 uppercase'
  return (
    <div className="flex flex-col gap-2">
      {htmlFor ? (
        <label htmlFor={htmlFor} className={classeTitulo}>
          {titulo}
        </label>
      ) : (
        <h2 className={classeTitulo}>{titulo}</h2>
      )}
      {children}
      {erro ? (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      ) : (
        dica && <p className="text-sm text-texto-2">{dica}</p>
      )}
    </div>
  )
}
