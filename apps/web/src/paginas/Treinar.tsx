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
import { Botao } from '../ui/componentes/Botao'
import { Card } from '../ui/componentes/Card'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../ui/componentes/FolhaInferior'
import { cx } from '../ui/cx'
import { IconeAvancar, IconeConfirmar, IconeFichas, IconeMais, IconeTreinar } from '../ui/icones'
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
  const plano = planoDeHoje(semanas, diasPorSemana, programa.inicioEm)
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
        className="-mt-2 flex min-h-12 items-center gap-2 rounded-xl text-texto-2 active:bg-superficie"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-texto">{programa.nome}</span>
          <span className="block text-sm">
            Semana {plano.indiceSemana + 1} de {semanas.length}
            {plano.semana?.deload && (
              <span className="ml-2 rounded-md bg-ouro/15 px-1.5 py-0.5 text-xs font-medium text-ouro">
                Deload
              </span>
            )}
          </span>
        </span>
        <IconeAvancar aria-hidden width={20} height={20} className="shrink-0" />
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
          <Card titulo="Hoje é descanso">
            {itemProximo ? (
              <ul className="-mx-4 -mb-4 border-t border-borda">{itemProximo}</ul>
            ) : (
              <p className="text-sm text-texto-2">Nenhum treino com dia da semana marcado.</p>
            )}
          </Card>
        )
      )}

      {avisoErro}

      {outros.length > 0 && (
        <section aria-labelledby="titulo-semana" className="flex flex-col gap-2">
          <h2 id="titulo-semana" className="text-sm font-semibold text-texto-2">
            {plano.rodizio ? 'Qual treino hoje?' : 'Esta semana'}
          </h2>
          <ul className="divide-y divide-borda overflow-hidden rounded-2xl border border-borda bg-superficie">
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
    <Card className="border-ouro/60">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ouro">Treino em andamento</p>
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
    </Card>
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
    <Card className="border-ouro/60">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-ouro">
        <IconeConfirmar aria-hidden width={16} height={16} />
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
      {itemProximo && <ul className="-mx-4 mt-4 -mb-4 border-t border-borda">{itemProximo}</ul>}
    </Card>
  )
}

/** Selo de um dia na lista da semana: "Feito" (ouro), "Pulado" ou, no rodízio, "Próximo" (ADR-0042). */
function SeloDia({ estado, proximo }: { estado: EstadoDia | undefined; proximo: boolean }) {
  const [texto, classe] = estado?.feito
    ? ['Feito', 'bg-ouro/15 text-ouro']
    : estado?.pulado
      ? ['Pulado', 'bg-superficie-alta text-texto-2']
      : proximo
        ? ['Próximo', 'border border-ouro/60 text-ouro']
        : [null, '']
  if (!texto) return null
  return (
    <span className={cx('shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium', classe)}>
      {texto}
    </span>
  )
}

/** Linha do próximo treino no card de descanso: link para a ficha ou botão que abre a folha de começar. */
function ItemProximo({
  texto,
  para,
  onAbrir,
}: { texto: string } & (
  { para: string; onAbrir?: never } | { para?: never; onAbrir: () => void }
)) {
  const classe =
    'flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left active:bg-superficie-alta'
  const conteudo = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-texto-2">Próximo treino</span>
        <span className="block font-medium">{texto}</span>
      </span>
      <IconeAvancar aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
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
    <Card titulo={titulo}>
      <p className="-mt-2 mb-3 text-xl font-bold tracking-tight">{dia.nome}</p>
      {editor && exercicios.length === 0 ? (
        <p className="text-sm text-texto-2">Nenhum exercício neste dia ainda.</p>
      ) : (
        <ol className="-mx-4 divide-y divide-borda border-y border-borda">
          {exercicios.map(({ prescrito, exercicio }) => (
            <li key={prescrito.id} className="flex min-h-16 items-center gap-3 px-4 py-2">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-superficie-alta">
                {exercicio && (
                  <IconeMusculo grupo={exercicio.musculosPrimarios[0] ?? 'peito'} tamanho={40} />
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
                  <span>{resumoPrescricao(prescrito)}</span>
                  {exercicio && <TagEquipamento equipamento={exercicio.equipamento} />}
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
    </Card>
  )
}
