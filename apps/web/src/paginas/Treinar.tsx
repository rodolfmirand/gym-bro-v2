import { rotuloDiaSemana, type DiaTreino, type Sessao } from '@gymbro/shared'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { useEditorDia, useProgramaAtivo } from '../dados/programas'
import { formatarDuracao } from '../dados/resumo'
import { chaveData, estadoDaSemana, proximoDoRodizio, type EstadoDia } from '../dados/semanaTreino'
import {
  comecarSessao,
  registrarPulos,
  useSessaoEmAndamento,
  useSessoesDoPrograma,
  type SessaoEmAndamento,
} from '../dados/sessoes'
import { planoDeHoje } from '../dados/treinoDoDia'
import { Pagina } from '../layout/Pagina'
import { Cronometro } from './treino/Cronometro'
import { IconeMusculo } from '../ui/anatomia/IconeMusculo'
import { IconeModalidade } from '../ui/IconeModalidade'
import { Botao } from '../ui/componentes/Botao'
import { Destaque } from '../ui/componentes/Card'
import { classeLinha, classeLista, Selo, Seta, TituloSecao } from '../ui/componentes/Lista'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../ui/componentes/FolhaInferior'
import { cx } from '../ui/cx'
import { IconeConfirmar, IconeFichas, IconeMais, IconeTreinar } from '../ui/icones'
import { TagEquipamento } from '../ui/TagEquipamento'
import { caminhoDia, caminhoPrograma } from './fichas/caminhos'
import { ItemDia } from './fichas/ItemDia'
import { resumoPrescricao } from './fichas/prescricao'

const formatoHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

/**
 * Aba Treinar: o treino de hoje do programa ativo, pela semana atual e pelo dia da semana (S2.6, ADR-0035), e
 * começar ou continuar a sessão de treino (S3.1, ADR-0037). Com um treino em andamento, só dá para continuar.
 * Mostra o que foi feito e pulado na semana, e grava os pulos ao abrir (S3.6, ADR-0042).
 */
export function Treinar() {
  const navegar = useNavigate()
  const estrutura = useProgramaAtivo()
  const emAndamento = useSessaoEmAndamento()
  const [escolhido, setEscolhido] = useState<DiaTreino | null>(null)
  const [comecando, setComecando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const sessoes = useSessoesDoPrograma(estrutura?.programa.id)

  // Pulos (ADR-0042): uma verificação por programa, ativação e dia; o id fixo evita duplicar.
  const verificado = useRef<string | null>(null)
  useEffect(() => {
    if (!estrutura) return
    const { id, inicioEm, ativadoEm } = estrutura.programa
    const chave = `${id}:${inicioEm}:${ativadoEm}:${chaveData(new Date())}`
    if (verificado.current === chave) return
    verificado.current = chave
    void registrarPulos(estrutura)
  }, [estrutura])

  if (estrutura === undefined || emAndamento === undefined || sessoes === undefined) return null
  const podeComecar = emAndamento === null

  async function comecar(diaId: string | null) {
    setEscolhido(null)
    setComecando(true)
    setErro(null)
    try {
      const sessao = await comecarSessao(diaId)
      navegar(`/treino/${sessao.id}`)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível começar o treino.')
      setComecando(false)
    }
  }

  const avisoErro = erro && (
    <p role="alert" className="text-sm text-alerta">
      {erro}
    </p>
  )
  const cardAndamento = emAndamento && <CardEmAndamento andamento={emAndamento} />

  if (estrutura === null)
    return (
      <Pagina titulo="Treinar">
        {cardAndamento}
        {podeComecar && (
          <EstadoVazio
            icone={IconeTreinar}
            titulo="Nenhum programa ativo"
            texto="Ative um programa na aba Fichas e o treino do dia aparece aqui. Ou comece um treino livre."
            acao={
              <div className="flex flex-col gap-2">
                <Botao icone={IconeMais} disabled={comecando} onClick={() => void comecar(null)}>
                  Começar treino livre
                </Botao>
                <Botao variante="secundario" icone={IconeFichas} onClick={() => navegar('/fichas')}>
                  Ir para Fichas
                </Botao>
              </div>
            }
          />
        )}
        {avisoErro}
      </Pagina>
    )

  const { programa, semanas, diasPorSemana, exerciciosPorDia } = estrutura
  const plano = planoDeHoje(semanas, diasPorSemana, programa)
  const estados = estadoDaSemana(sessoes, Date.now())
  const feitoHoje = plano.hoje ? (estados.get(plano.hoje.id)?.feito ?? null) : null
  // Rodízio: o próximo dia sugerido vai para o topo da lista, com o selo "Próximo" (ADR-0042).
  const proximoRodizio = plano.rodizio ? proximoDoRodizio(plano.dias, diasPorSemana, sessoes) : null
  const outros = plano.dias.filter((d) => d.id !== plano.hoje?.id)
  if (proximoRodizio)
    outros.sort((a, b) => Number(b.id === proximoRodizio.id) - Number(a.id === proximoRodizio.id))
  const linkPrograma = caminhoPrograma(programa.id)
  // Com treino em andamento, tocar num dia abre a ficha; sem, abre a folha de começar (ADR-0037).
  const abrirDia = (dia: DiaTreino) =>
    podeComecar ? { onAbrir: () => setEscolhido(dia) } : { para: caminhoDia(programa.id, dia.id) }
  const itemProximo = plano.proximo && (
    <ItemProximo
      texto={textoProximo(
        plano.proximo.dia,
        plano.proximo.semanaQueVem && semanas.length > 1 ? plano.proximo.indiceSemana + 1 : null,
      )}
      {...abrirDia(plano.proximo.dia)}
    />
  )

  return (
    <Pagina titulo="Treinar">
      {cardAndamento}

      <Link
        to={linkPrograma}
        className="-mx-4 -mt-2 flex min-h-12 items-center gap-2 px-4 text-texto-2 transition-colors active:bg-superficie lg:rounded-xl lg:hover:bg-superficie/60"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-texto">{programa.nome}</span>
          <span className="flex items-baseline gap-2 text-sm">
            Semana {plano.indiceSemana + 1} de {semanas.length}
            {plano.semana?.deload && <Selo>Deload</Selo>}
          </span>
        </span>
        <Seta />
      </Link>

      {plano.dias.length === 0 ? (
        <EstadoVazio
          icone={IconeFichas}
          titulo="Nenhum treino nesta semana"
          texto="Adicione os dias de treino da semana no programa."
          acao={
            <Botao variante="secundario" onClick={() => navegar(linkPrograma)}>
              Abrir programa
            </Botao>
          }
        />
      ) : plano.hoje && feitoHoje ? (
        <TreinoConcluido dia={plano.hoje} sessao={feitoHoje} itemProximo={itemProximo} />
      ) : plano.hoje ? (
        <TreinoDeHoje
          programaId={programa.id}
          dia={plano.hoje}
          acaoComecar={
            podeComecar && (
              <Botao
                icone={IconeTreinar}
                larguraTotal
                disabled={comecando}
                onClick={() => plano.hoje && void comecar(plano.hoje.id)}
              >
                {comecando ? 'Começando…' : 'Começar treino'}
              </Botao>
            )
          }
        />
      ) : (
        !plano.rodizio && (
          <Destaque>
            <p className="text-xl font-bold tracking-tight">Hoje é descanso</p>
            {itemProximo ? (
              <ul className="mt-1">{itemProximo}</ul>
            ) : (
              <p className="text-sm text-texto-2">Nenhum treino com dia da semana marcado.</p>
            )}
          </Destaque>
        )
      )}

      {avisoErro}

      {outros.length > 0 && (
        <section aria-labelledby="titulo-semana" className="mt-2 flex flex-col gap-1">
          <TituloSecao id="titulo-semana">
            {plano.rodizio ? 'Qual treino hoje?' : 'Esta semana'}
          </TituloSecao>
          <ul className={classeLista}>
            {outros.map((d) => (
              <ItemDia
                key={d.id}
                dia={d}
                exercicios={exerciciosPorDia.get(d.id) ?? 0}
                selo={<SeloDia estado={estados.get(d.id)} proximo={d.id === proximoRodizio?.id} />}
                {...abrirDia(d)}
              />
            ))}
          </ul>
        </section>
      )}

      {podeComecar && (
        <Botao
          variante="fantasma"
          icone={IconeMais}
          larguraTotal
          disabled={comecando}
          onClick={() => void comecar(null)}
        >
          Treino livre
        </Botao>
      )}

      <FolhaInferior
        aberta={escolhido !== null}
        onFechar={() => setEscolhido(null)}
        titulo={escolhido ? textoProximo(escolhido, null) : ''}
      >
        <div className="flex flex-col gap-2">
          <Botao
            icone={IconeTreinar}
            larguraTotal
            disabled={comecando}
            onClick={() => escolhido && void comecar(escolhido.id)}
          >
            Começar este treino
          </Botao>
          <Botao
            variante="secundario"
            icone={IconeFichas}
            larguraTotal
            onClick={() => escolhido && navegar(caminhoDia(programa.id, escolhido.id))}
          >
            Ver na ficha
          </Botao>
        </div>
      </FolhaInferior>
    </Pagina>
  )
}

/** Card do treino em andamento, no topo da aba (ADR-0037). */
function CardEmAndamento({ andamento: { sessao, titulo } }: { andamento: SessaoEmAndamento }) {
  const navegar = useNavigate()
  return (
    <Destaque>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-wider text-ouro uppercase">
          Treino em andamento
        </p>
        <Cronometro inicio={sessao.iniciadaEm} className="text-lg" />
      </div>
      <p className="mt-1 text-xl font-bold tracking-tight">{titulo}</p>
      <p className="text-sm text-texto-2">Começou às {formatoHora.format(sessao.iniciadaEm)}</p>
      <Botao
        icone={IconeTreinar}
        larguraTotal
        className="mt-3"
        onClick={() => navegar(`/treino/${sessao.id}`)}
      >
        Continuar
      </Botao>
    </Destaque>
  )
}

/** Card do treino de hoje já feito (ADR-0042): o resumo a um toque e o próximo treino. */
function TreinoConcluido({
  dia,
  sessao,
  itemProximo,
}: {
  dia: DiaTreino
  sessao: Sessao
  itemProximo: ReactNode
}) {
  const navegar = useNavigate()
  const terminadaEm = sessao.terminadaEm ?? sessao.iniciadaEm
  return (
    <Destaque>
      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-ouro uppercase">
        <IconeConfirmar aria-hidden width={14} height={14} />
        Treino de hoje concluído
      </p>
      <p className="mt-1 text-xl font-bold tracking-tight">{dia.nome}</p>
      <p className="text-sm text-texto-2">
        {formatarDuracao(terminadaEm - sessao.iniciadaEm)} · terminou às{' '}
        {formatoHora.format(terminadaEm)}
      </p>
      <Botao
        variante="secundario"
        larguraTotal
        className="mt-3"
        onClick={() => navegar(`/treino/${sessao.id}/resumo`)}
      >
        Ver resumo
      </Botao>
      {itemProximo && <ul className="mt-2">{itemProximo}</ul>}
    </Destaque>
  )
}

/** Selo de um dia na lista da semana: "Feito" (ouro), "Pulado" ou, no rodízio, "Próximo" (ADR-0042). */
function SeloDia({ estado, proximo }: { estado: EstadoDia | undefined; proximo: boolean }) {
  if (estado?.feito) return <Selo>Feito</Selo>
  if (estado?.pulado) return <Selo tom="neutro">Pulado</Selo>
  if (proximo) return <Selo>Próximo</Selo>
  return null
}

/** Linha do próximo treino no card de descanso: link para a ficha ou botão que abre a folha de começar. */
function ItemProximo({
  texto,
  para,
  onAbrir,
}: { texto: string } & (
  { para: string; onAbrir?: never } | { para?: never; onAbrir: () => void }
)) {
  // Dentro do destaque (com filete), a linha não vai até a borda da tela.
  const classe = cx(classeLinha, 'min-h-14 -ml-4 pl-4')
  const conteudo = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-texto-2">Próximo treino</span>
        <span className="block font-medium">{texto}</span>
      </span>
      <Seta />
    </>
  )
  return (
    <li>
      {para !== undefined ? (
        <Link to={para} className={classe}>
          {conteudo}
        </Link>
      ) : (
        <button type="button" onClick={onAbrir} className={classe}>
          {conteudo}
        </button>
      )}
    </li>
  )
}

/** "Quarta · Pull A", ou "Segunda · Push A, semana 3" quando o próximo treino já é na outra semana. */
function textoProximo(dia: DiaTreino, semana: number | null): string {
  const quando = dia.diaSemana ? `${rotuloDiaSemana[dia.diaSemana]} · ` : ''
  return `${quando}${dia.nome}${semana !== null ? `, semana ${semana}` : ''}`
}

/** Card do treino de hoje: os exercícios com a prescrição (ícone de músculo e tag de equipamento, ADR-0033). */
function TreinoDeHoje({
  programaId,
  dia,
  acaoComecar,
}: {
  programaId: string
  dia: DiaTreino
  /** "Começar treino"; vazio com um treino em andamento. */
  acaoComecar: ReactNode
}) {
  const navegar = useNavigate()
  const editor = useEditorDia(dia.id)
  const exercicios = editor?.exercicios ?? []
  const titulo = `Hoje · ${dia.diaSemana ? rotuloDiaSemana[dia.diaSemana] : ''}`

  return (
    <Destaque>
      <p className="text-xs font-semibold tracking-wider text-ouro uppercase">{titulo}</p>
      <p className="mb-2 text-xl font-bold tracking-tight">{dia.nome}</p>
      {editor && exercicios.length === 0 ? (
        <p className="text-sm text-texto-2">Nenhum exercício neste dia ainda.</p>
      ) : (
        <ol className="divide-y divide-borda/60">
          {exercicios.map(({ prescrito, exercicio }) => (
            <li key={prescrito.id} className="flex min-h-16 items-center gap-3 py-2">
              <span className="flex size-10 shrink-0 items-center justify-center">
                {exercicio?.aerobico ? (
                  <IconeModalidade
                    modalidade={exercicio.aerobico}
                    tamanho={30}
                    className="text-ouro"
                  />
                ) : (
                  exercicio && (
                    <IconeMusculo grupo={exercicio.musculosPrimarios[0] ?? 'peito'} tamanho={40} />
                  )
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">
                  {prescrito.grupoSuperset !== null && (
                    <span className="mr-1.5 text-xs font-semibold text-ouro">
                      {prescrito.grupoSuperset}
                    </span>
                  )}
                  {exercicio?.nome ?? 'Exercício removido'}
                </span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-texto-2">
                  <span>{resumoPrescricao(prescrito, exercicio)}</span>
                  {exercicio && !exercicio.aerobico && (
                    <TagEquipamento equipamento={exercicio.equipamento} />
                  )}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-4 flex flex-col gap-2">
        {acaoComecar}
        <Botao
          variante={acaoComecar ? 'fantasma' : 'secundario'}
          icone={IconeFichas}
          larguraTotal
          onClick={() => navegar(caminhoDia(programaId, dia.id))}
        >
          Ver na ficha
        </Botao>
      </div>
    </Destaque>
  )
}
