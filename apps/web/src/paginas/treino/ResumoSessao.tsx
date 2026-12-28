import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { incrementoPadraoKg, rotuloTipoSerie, type Recorde } from '@gymbro/shared'
import {
  corrigirAerobico,
  detalhesAerobico,
  excluirAerobico,
  formatarDistancia,
  textoAerobico,
} from '../../dados/aerobico'
import { atualizarFicha, useMudancasDoTreino } from '../../dados/atualizarFicha'
import { numerosDasSeries } from '../../dados/execucao'
import { rotuloRecorde, valorRecorde } from '../../dados/recordes'
import { formatarDuracao, resumoSessao } from '../../dados/resumo'
import {
  corrigirSerie,
  descartarSessao,
  desfazerSerie,
  mudarNotaSessao,
  useSessao,
} from '../../dados/sessoes'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { cx } from '../../ui/cx'
import { formatarNumero } from '../../ui/formato'
import {
  IconeConfirmar,
  IconeFichas,
  IconeMenu,
  IconeNota,
  IconeRecordeAtivo,
  IconeRemover,
  IconeTreinar,
  IconeVoltar,
} from '../../ui/icones'
import { plural } from '../fichas/caminhos'
import { ItemMenu } from '../fichas/ItemMenu'
import { unidadeCurta } from './CardExercicio'
import { AtualizarFicha } from './AtualizarFicha'
import { EditarAerobico } from './EditarAerobico'
import { EditarSerie } from './EditarSerie'
import { EditorNota } from './EditorNota'

const formatoData = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const kg = (valor: number) => `${formatarNumero(Math.round(valor), 0)} kg`

type Folha = 'menu' | 'nota' | 'excluir' | 'ficha' | { serieId: string } | { aerobicoId: string }

/**
 * Resumo de um treino finalizado (S3.6, ADR-0042), que é também o detalhe do treino no Histórico (S4.4,
 * ADR-0047): duração, séries, tonelagem e exercícios, os recordes e as séries de cada exercício. Tocar numa série
 * abre a correção; o menu tem a nota e a exclusão do treino.
 * - `resumo` (fim do treino): "Concluir" volta para a aba Treinar sem deixar o resumo no histórico de navegação. Se
 *   o treino mudou em relação à ficha, pergunta se ela deve acompanhar (ADR-0065).
 * - `historico`: sem "Concluir"; o voltar volta para onde se veio (Histórico ou detalhe do exercício).
 */
export function ResumoSessao({ origem = 'resumo' }: { origem?: 'resumo' | 'historico' }) {
  const { id } = useParams()
  const navegar = useNavigate()
  const local = useLocation()
  const dados = useSessao(id)
  const [folha, setFolha] = useState<Folha | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const mudancas = useMudancasDoTreino(origem === 'resumo' ? id : undefined)
  const [fichaAtualizada, setFichaAtualizada] = useState(false)
  // Veio de "Finalizar": a pergunta abre sozinha, uma vez.
  const perguntarFicha = local.state?.perguntarFicha === true

  const sair = () => {
    if (origem === 'resumo') navegar('/', { replace: true })
    // Entrou direto pelo endereço: não há para onde voltar.
    else if (local.key === 'default') navegar('/historico', { replace: true })
    else navegar(-1)
  }
  const botaoVoltar = <BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={sair} />

  if (dados === undefined) return null
  if (dados === null)
    return (
      <Pagina titulo="Resumo" voltar={botaoVoltar}>
        <EstadoVazio
          icone={IconeTreinar}
          titulo="Treino não encontrado"
          texto="Ele pode ter sido descartado ou excluído."
          acao={<Botao onClick={sair}>Voltar</Botao>}
        />
      </Pagina>
    )

  const { sessao, titulo, exercicios, recordes } = dados
  // Ainda em andamento: o resumo só existe depois de finalizar.
  if (sessao.terminadaEm === null) return <Navigate to={`/treino/${sessao.id}`} replace />

  const data = formatoData.format(sessao.iniciadaEm)
  if (sessao.pulada)
    return (
      <Pagina titulo="Treino pulado" voltar={botaoVoltar}>
        <p className="-mt-2 text-texto-2">
          {titulo} · <span className="first-letter:uppercase">{data}</span>
        </p>
        <Botao larguraTotal onClick={sair}>
          Voltar
        </Botao>
      </Pagina>
    )

  async function executar(acao: () => Promise<unknown>) {
    setErro(null)
    try {
      await acao()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  async function excluirTreino() {
    setFolha(null)
    await executar(async () => {
      await descartarSessao(sessao.id)
      if (origem === 'resumo') navegar('/', { replace: true })
      else sair()
    })
  }

  const resumo = resumoSessao(sessao, exercicios)
  const comSeries = exercicios.filter((x) => x.feitas.length > 0)
  const totalSeries = comSeries.reduce((n, x) => n + x.feitas.length, 0)
  const { aerobicos } = resumo
  const nadaFeito = totalSeries === 0 && !aerobicos
  // Recordes do treino (ADR-0045): o último de cada tipo por exercício, na ordem da sessão.
  const linhasRecorde = exercicios.flatMap(({ exercicioSessao, exercicio, feitas }) => {
    const porTipo = new Map<string, Recorde>()
    for (const f of [...feitas].sort((a, b) => a.concluidaEm - b.concluidaEm))
      for (const r of recordes.get(f.id) ?? []) porTipo.set(`${r.base}:${r.tipo}`, r)
    return [...porTipo.values()].map((r) => ({
      chave: `${exercicioSessao.id}:${r.base}:${r.tipo}`,
      nome: exercicio?.nome ?? 'Exercício removido',
      texto: `${rotuloRecorde[r.tipo]} ${valorRecorde(r)}`,
    }))
  })
  const numeros = [
    { rotulo: 'Duração', valor: formatarDuracao(resumo.duracaoMs) },
    ...(totalSeries > 0
      ? [
          { rotulo: 'Séries', valor: String(resumo.series) },
          { rotulo: 'Tonelagem', valor: kg(resumo.tonelagemKg) },
        ]
      : []),
    ...(aerobicos
      ? [{ rotulo: 'Aeróbico', valor: formatarDuracao(aerobicos.duracaoSegundos * 1000) }]
      : []),
    ...(aerobicos && aerobicos.distanciaMetros > 0
      ? [{ rotulo: 'Distância', valor: formatarDistancia(aerobicos.distanciaMetros) }]
      : []),
    { rotulo: 'Exercícios', valor: String(resumo.exercicios.length) },
  ]
  const daFolha =
    typeof folha === 'object' && folha !== null && 'serieId' in folha
      ? comSeries.flatMap((x) => {
          const serie = x.feitas.find((f) => f.id === folha.serieId)
          return serie ? [{ ...x, serie }] : []
        })[0]
      : undefined
  const aerobicoDaFolha =
    typeof folha === 'object' && folha !== null && 'aerobicoId' in folha
      ? resumo.exercicios.find((x) => x.aerobico?.id === folha.aerobicoId)
      : undefined
  const fechar = () => setFolha(null)
  function fecharFicha() {
    setFolha((f) => (f === 'ficha' ? null : f))
    // Limpa o pedido do endereço, para não perguntar de novo ao recarregar a página.
    if (perguntarFicha) navegar(local.pathname, { replace: true, state: null })
  }
  /** "Supino reto · série 2", "Supino reto · aquecimento", "Supino reto · top set". */
  const tituloEdicao = (() => {
    if (!daFolha) return 'Editar série'
    const { serie, exercicioSessao, exercicio } = daFolha
    const nome = exercicio?.nome ?? 'Exercício removido'
    if (serie.tipo === 'aquecimento') return `${nome} · aquecimento`
    if (serie.tipo !== 'trabalho') return `${nome} · ${rotuloTipoSerie[serie.tipo].toLowerCase()}`
    const n = numerosDasSeries(exercicioSessao.series)[serie.ordem]
    return n ? `${nome} · série ${n}` : nome
  })()

  return (
    <Pagina
      titulo={origem === 'resumo' ? 'Treino concluído' : titulo}
      voltar={botaoVoltar}
      acao={
        <BotaoIcone icone={IconeMenu} rotulo="Opções do treino" onClick={() => setFolha('menu')} />
      }
    >
      <div className="-mt-3">
        {origem === 'resumo' && <p className="text-xl font-bold tracking-tight">{titulo}</p>}
        <p className="text-sm text-texto-2 first-letter:uppercase">
          {data}
          {sessao.deload && ' · deload'}
        </p>
      </div>

      {nadaFeito ? (
        <Card>
          <p className="font-semibold">Treino vazio</p>
          <p className="mt-1 text-texto-2">Tudo o que foi feito nele foi excluído.</p>
          <Botao
            variante="perigo"
            icone={IconeRemover}
            larguraTotal
            className="mt-4"
            onClick={() => setFolha('excluir')}
          >
            Excluir treino
          </Botao>
        </Card>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-5 py-2">
            {numeros.map(({ rotulo, valor }) => (
              <div key={rotulo} className="flex flex-col gap-1">
                <dt className="text-xs font-semibold tracking-wider text-texto-2 uppercase">
                  {rotulo}
                </dt>
                <dd className="numeros text-2xl font-bold">{valor}</dd>
              </div>
            ))}
          </dl>

          {linhasRecorde.length > 0 && (
            <Card
              titulo={
                <span className="flex items-center gap-2">
                  <IconeRecordeAtivo aria-hidden width={18} height={18} className="text-ouro" />
                  {linhasRecorde.length === 1 ? '1 recorde' : `${linhasRecorde.length} recordes`}
                </span>
              }
              className="border-ouro/60"
            >
              <ul className="-mx-4 -mb-4 divide-y divide-borda border-t border-borda">
                {linhasRecorde.map((l) => (
                  <li key={l.chave} className="flex items-baseline gap-3 px-4 py-2.5">
                    <span className="min-w-0 flex-1 font-medium">{l.nome}</span>
                    <span className="numeros shrink-0 text-sm font-semibold text-ouro">
                      {l.texto}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card titulo="Exercícios">
            <ol className="-mx-4 -mb-4 divide-y divide-borda border-t border-borda">
              {resumo.exercicios.map(({ exercicioSessao: e, exercicio, tonelagemKg, aerobico }) => {
                const feitas = [
                  ...(comSeries.find((x) => x.exercicioSessao.id === e.id)?.feitas ?? []),
                ].sort((a, b) => a.ordem - b.ordem)
                const numerosSerie = numerosDasSeries(e.series)
                return (
                  <li key={e.id} className="py-2">
                    <p className="flex items-baseline gap-3 px-4 pb-1">
                      <span className="min-w-0 flex-1 font-medium">
                        {e.grupoSuperset !== null && (
                          <span className="mr-1.5 text-xs font-semibold text-ouro">
                            {e.grupoSuperset}
                          </span>
                        )}
                        {exercicio?.nome ?? 'Exercício removido'}
                      </span>
                      {tonelagemKg > 0 && (
                        <span className="numeros shrink-0 text-sm text-texto-2">
                          {kg(tonelagemKg)}
                        </span>
                      )}
                    </p>
                    {aerobico && (
                      <button
                        type="button"
                        onClick={() => setFolha({ aerobicoId: aerobico.id })}
                        className="numeros flex min-h-11 w-full flex-col justify-center px-4 py-1 text-left active:bg-superficie-alta"
                      >
                        <span>{textoAerobico(exercicio?.aerobico ?? 'outro', aerobico)}</span>
                        {detalhesAerobico(aerobico) && (
                          <span className="text-sm text-texto-2">{detalhesAerobico(aerobico)}</span>
                        )}
                        {aerobico.notas && (
                          <span className="text-sm break-words whitespace-pre-line text-texto-2">
                            {aerobico.notas}
                          </span>
                        )}
                      </button>
                    )}
                    <ul>
                      {feitas.map((f) => {
                        const aquecimento = f.tipo === 'aquecimento'
                        const rotulo = aquecimento
                          ? 'Aquec.'
                          : f.tipo === 'trabalho'
                            ? String(numerosSerie[f.ordem] ?? '')
                            : rotuloTipoSerie[f.tipo]
                        const rpe = f.rpe === null ? '' : ` @ ${formatarNumero(f.rpe)}`
                        return (
                          <li key={f.id}>
                            <button
                              type="button"
                              onClick={() => setFolha({ serieId: f.id })}
                              aria-label={`Editar ${aquecimento ? 'aquecimento' : `série ${rotulo}`}`}
                              className={cx(
                                'flex min-h-11 w-full items-center gap-3 px-4 text-left active:bg-superficie-alta',
                                aquecimento ? 'text-sm text-texto-2' : 'text-base',
                              )}
                            >
                              <span
                                className={cx(
                                  'numeros w-14 shrink-0 text-sm font-semibold',
                                  f.tipo === 'trabalho' ? 'text-texto-2' : 'text-ouro',
                                )}
                              >
                                {rotulo}
                              </span>
                              <span className="numeros min-w-0 flex-1">
                                {formatarNumero(f.cargaKg)}{' '}
                                <span className="text-sm text-texto-2">
                                  {unidadeCurta[f.modoCarga]}
                                </span>{' '}
                                × {f.reps}
                                {rpe}
                              </span>
                              {f.notas && (
                                <IconeNota
                                  role="img"
                                  aria-label="Com nota"
                                  width={16}
                                  height={16}
                                  className="shrink-0 text-texto-2"
                                />
                              )}
                              {recordes.has(f.id) && (
                                <IconeRecordeAtivo
                                  role="img"
                                  aria-label="Recorde"
                                  width={16}
                                  height={16}
                                  className="shrink-0 text-ouro"
                                />
                              )}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </li>
                )
              })}
            </ol>
          </Card>
        </>
      )}

      {sessao.notas && (
        <button
          type="button"
          onClick={() => setFolha('nota')}
          className="flex gap-2 border-l-2 border-borda py-1 pl-4 text-left text-sm text-texto-2 transition-colors active:text-texto lg:hover:text-texto"
        >
          <IconeNota aria-hidden width={16} height={16} className="mt-0.5 shrink-0" />
          <span className="min-w-0 break-words whitespace-pre-line">{sessao.notas}</span>
        </button>
      )}

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      {fichaAtualizada && (
        <p role="status" className="flex items-start gap-2 text-sm text-sucesso">
          <IconeConfirmar aria-hidden width={20} height={20} className="mt-px shrink-0" />
          Ficha atualizada.
        </p>
      )}

      {origem === 'resumo' && (
        <Botao icone={IconeConfirmar} larguraTotal onClick={sair}>
          Concluir
        </Botao>
      )}

      <FolhaInferior
        aberta={folha === 'menu'}
        onFechar={() => setFolha((f) => (f === 'menu' ? null : f))}
        titulo="Opções do treino"
      >
        <ul className="-mx-4">
          {mudancas && (
            <ItemMenu
              icone={IconeFichas}
              rotulo="Atualizar a ficha"
              descricao="Leva para a ficha os exercícios que mudaram neste treino."
              onClick={() => setFolha('ficha')}
            />
          )}
          <ItemMenu
            icone={IconeNota}
            rotulo="Nota do treino"
            descricao={sessao.notas || 'Como foi, como estava, o que mudar.'}
            onClick={() => setFolha('nota')}
          />
          <ItemMenu
            icone={IconeRemover}
            rotulo="Excluir treino"
            descricao="Apaga este treino e tudo o que foi feito nele."
            perigo
            onClick={() => setFolha('excluir')}
          />
        </ul>
      </FolhaInferior>

      <FolhaInferior
        aberta={!!mudancas && (folha === 'ficha' || perguntarFicha)}
        onFechar={fecharFicha}
        titulo="Atualizar a ficha?"
      >
        {mudancas && (folha === 'ficha' || perguntarFicha) && (
          <AtualizarFicha
            dados={mudancas}
            onManter={fecharFicha}
            onAtualizar={(escolhidas, todasSemanas) => {
              fecharFicha()
              void executar(async () => {
                await atualizarFicha(sessao.id, escolhidas, todasSemanas)
                setFichaAtualizada(true)
              })
            }}
          />
        )}
      </FolhaInferior>

      <FolhaInferior aberta={folha === 'nota'} onFechar={fechar} titulo="Nota do treino">
        {folha === 'nota' && (
          <EditorNota
            id="nota-sessao"
            rotulo="Nota do treino"
            max={1000}
            inicial={sessao.notas}
            onSalvar={(texto) => {
              fechar()
              void executar(() => mudarNotaSessao(sessao.id, texto))
            }}
          />
        )}
      </FolhaInferior>

      <FolhaInferior aberta={folha === 'excluir'} onFechar={fechar} titulo="Excluir o treino?">
        <p className="text-texto-2">
          {totalSeries > 0 && !aerobicos
            ? `${plural(totalSeries, 'série', 'séries')} em ${plural(comSeries.length, 'exercício', 'exercícios')} serão apagadas.`
            : nadaFeito
              ? 'O treino será apagado.'
              : `O que foi feito em ${plural(resumo.exercicios.length, 'exercício', 'exercícios')} será apagado.`}{' '}
          Os recordes e os números se recalculam. A ficha não muda.
        </p>
        <div className="flex flex-col gap-2">
          <Botao variante="perigo" larguraTotal onClick={() => void excluirTreino()}>
            Excluir
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={fechar}>
            Cancelar
          </Botao>
        </div>
      </FolhaInferior>

      <FolhaInferior
        aberta={aerobicoDaFolha !== undefined}
        onFechar={fechar}
        titulo={aerobicoDaFolha?.exercicio?.nome ?? 'Editar aeróbico'}
      >
        {aerobicoDaFolha?.aerobico && (
          <EditarAerobico
            key={aerobicoDaFolha.aerobico.id}
            aerobico={aerobicoDaFolha.aerobico}
            modalidade={aerobicoDaFolha.exercicio?.aerobico ?? 'outro'}
            onSalvar={(valores) => {
              const { id } = aerobicoDaFolha.aerobico ?? {}
              fechar()
              if (id) void executar(() => corrigirAerobico(id, valores))
            }}
            onExcluir={() => {
              const { id } = aerobicoDaFolha.aerobico ?? {}
              fechar()
              if (id) void executar(() => excluirAerobico(id))
            }}
          />
        )}
      </FolhaInferior>

      <FolhaInferior aberta={daFolha !== undefined} onFechar={fechar} titulo={tituloEdicao}>
        {daFolha && (
          <EditarSerie
            key={daFolha.serie.id}
            serie={daFolha.serie}
            passoCarga={daFolha.exercicio ? incrementoPadraoKg(daFolha.exercicio.equipamento) : 2.5}
            onSalvar={(valores) => {
              fechar()
              void executar(() => corrigirSerie(daFolha.serie.id, valores))
            }}
            onExcluir={() => {
              fechar()
              void executar(() => desfazerSerie(daFolha.serie.id))
            }}
          />
        )}
      </FolhaInferior>
    </Pagina>
  )
}
