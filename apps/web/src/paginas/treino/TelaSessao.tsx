import {
  incrementoPadraoKg,
  montarCarga,
  recordesDaSerie,
  tabelaAnilhas,
  rotuloTipoSerie,
  TipoSerie,
  type Exercicio,
  type SerieExecutada,
} from '@gymbro/shared'
import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import {
  concluirAerobico,
  decorridoMs,
  excluirAerobico,
  iniciarCronometro,
  pausarCronometro,
  zerarCronometro,
} from '../../dados/aerobico'
import { gerarAquecimento } from '../../dados/aquecimento'
import { useConfiguracoes } from '../../dados/configuracoes'
import { cancelarDescansoDe, iniciarDescanso } from '../../dados/descanso'
import {
  descansoAposConcluir,
  exercicioDaVez,
  primeiraPendente,
  proximoAposConcluir,
  resumoUltimaVez,
  sugestao,
  type ExercicioEmExecucao,
} from '../../dados/execucao'
import { progressaoDoExercicio, textoMotivo } from '../../dados/progressao'
import { textoAvisoRecorde } from '../../dados/recordes'
import { terminoDaSessao } from '../../dados/resumo'
import {
  adicionarSerie,
  aplicarAquecimento,
  aquecimentosNoComeco,
  concluirSerie,
  descartarSessao,
  desfazerSerie,
  finalizarSessao,
  moverExercicio,
  mudarModoCarga,
  mudarNotaExercicio,
  mudarNotaSerie,
  mudarNotaSessao,
  mudarTipoSerie,
  removerExercicioSessao,
  removerSerie,
  trocarExercicio,
  useSessao,
  type ValoresSerie,
} from '../../dados/sessoes'
import { Pagina } from '../../layout/Pagina'
import { prepararSom } from '../../pwa/alarme'
import { AnimacaoExercicio } from '../../ui/AnimacaoExercicio'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Chip } from '../../ui/componentes/Chip'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import {
  IconeAquecimento,
  IconeDescer,
  IconeFinalizar,
  IconeMais,
  IconeMenos,
  IconeMenu,
  IconeNota,
  IconeRemover,
  IconeSubir,
  IconeTreinar,
  IconeVariacao,
  IconeVoltar,
} from '../../ui/icones'
import { imagensExecucao } from '../../ui/imagensExecucao'
import { useExercicios } from '../exercicios/dados'
import { plural } from '../fichas/caminhos'
import { ItemMenu } from '../fichas/ItemMenu'
import { DetalheAnilhas } from './Anilhas'
import { CardExercicio, type AvisoRecorde, type ValoresTela } from './CardExercicio'
import { EditorNota } from './EditorNota'
import { CardAerobico } from './CardAerobico'
import { Cronometro } from './Cronometro'

const formatoHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

type Folha =
  | { tipo: 'sessao' }
  | { tipo: 'descartar' }
  /** `agora`: o momento em que a folha abriu, para saber se a sessão foi esquecida aberta (ADR-0042). */
  | { tipo: 'finalizar'; agora: number }
  | { tipo: 'exercicio'; id: string }
  | { tipo: 'trocar'; id: string }
  | { tipo: 'remover'; id: string }
  | { tipo: 'serie'; id: string; ordem: number }
  | { tipo: 'notaExercicio'; id: string }
  | { tipo: 'notaSessao' }
  | { tipo: 'anilhas'; id: string; ordem: number }
  | { tipo: 'execucao'; id: string }

/** Valores alterados e ainda não concluídos, por série (`exercicioSessaoId:ordem`); só na tela (ADR-0038). */
type Rascunhos = Record<string, Partial<ValoresSerie>>
const chave = (exercicioSessaoId: string, ordem: number) => `${exercicioSessaoId}:${ordem}`

/** Card fechado por escolha do usuário (nenhum aberto). */
const NENHUM = ''

/**
 * Tela de execução do treino (S3.2, ADR-0038): um card por exercício, o da vez aberto, com a série em foco num
 * painel (steppers e "Concluir série"). Voltar não encerra a sessão: ela continua em andamento (ADR-0037).
 */
export function TelaSessao() {
  const { id } = useParams()
  const navegar = useNavigate()
  const dados = useSessao(id)
  const biblioteca = useExercicios()
  const [folha, setFolha] = useState<Folha | null>(null)
  // `null` = segue o exercício da vez; NENHUM = o usuário fechou o card aberto.
  const [aberto, setAberto] = useState<string | null>(null)
  const [foco, setFoco] = useState<{ id: string; ordem: number } | null>(null)
  const [rascunhos, setRascunhos] = useState<Rascunhos>({})
  const [erro, setErro] = useState<string | null>(null)
  // Recado do gerador de aquecimento por exercício ("Carga leve: sem aquecimento", ADR-0041).
  const [avisos, setAvisos] = useState<Record<string, string>>({})
  // Aviso do recorde da última série concluída (ADR-0045); some na próxima série ou ao tocar nele.
  const [recorde, setRecorde] = useState<(AvisoRecorde & { id: string; serieId: string }) | null>(
    null,
  )
  const configuracoes = useConfiguracoes()
  const anilhasConfig = configuracoes?.anilhas
  const tabela = useMemo(
    () => (anilhasConfig ? tabelaAnilhas(anilhasConfig) : null),
    [anilhasConfig],
  )

  const botaoVoltar = (
    <BotaoIcone icone={IconeVoltar} rotulo="Voltar" onClick={() => navegar('/')} />
  )

  if (dados === undefined) return null
  if (dados === null)
    return (
      <Pagina titulo="Treino" voltar={botaoVoltar}>
        <EstadoVazio
          icone={IconeTreinar}
          titulo="Treino não encontrado"
          texto="Ele pode ter sido descartado."
          acao={<Botao onClick={() => navegar('/')}>Ir para Treinar</Botao>}
        />
      </Pagina>
    )

  const {
    sessao,
    titulo,
    programa,
    semana,
    exercicios,
    ultimaVez,
    historico,
    recordes,
    prescritos,
    deloads,
    cronometros,
    ultimoAerobico,
  } = dados
  // Treino já finalizado (ou pulado): a tela é a do resumo (ADR-0042).
  if (sessao.terminadaEm !== null) return <Navigate to={`/treino/${sessao.id}/resumo`} replace />
  const contexto = [
    programa?.nome,
    semana && `semana ${semana.ordem + 1}`,
    sessao.deload && 'deload',
    `começou às ${formatoHora.format(sessao.iniciadaEm)}`,
  ].filter(Boolean)

  const lista: ExercicioEmExecucao[] = exercicios.map(
    ({ exercicioSessao, exercicio, feitas, aerobico }) => ({
      exercicioSessao,
      feitas: new Map(feitas.map((f) => [f.ordem, f])),
      aerobico: exercicio?.aerobico ? aerobico : undefined,
    }),
  )
  const daVez = exercicioDaVez(lista)
  // Regra de progressão de cada exercício (ADR-0046), por id do exercício da sessão.
  const progressoes = new Map(
    exercicios.map(({ exercicioSessao, exercicio }) => [
      exercicioSessao.id,
      progressaoDoExercicio({
        sessao,
        exercicioSessao,
        exercicio,
        prescrito: exercicioSessao.exercicioPrescritoId
          ? prescritos.get(exercicioSessao.exercicioPrescritoId)
          : undefined,
        historico: historico.get(exercicioSessao.exercicioId) ?? [],
        deloads,
        barra: barraDe(exercicio),
      }),
    ]),
  )
  const idAberto = aberto ?? daVez?.exercicioSessao.id ?? NENHUM

  async function executar(acao: () => Promise<unknown>) {
    setErro(null)
    try {
      await acao()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  /** Valores de uma série na tela: rascunho por cima do feito ou do sugerido. */
  function valoresDe(item: ExercicioEmExecucao, ordem: number): ValoresTela {
    const e = item.exercicioSessao
    const feita = item.feitas.get(ordem)
    const rascunho = rascunhos[chave(e.id, ordem)] ?? {}
    if (feita)
      return {
        cargaKg: rascunho.cargaKg ?? feita.cargaKg,
        reps: rascunho.reps ?? feita.reps,
        modoCarga: rascunho.modoCarga ?? feita.modoCarga,
        rpe: rascunho.rpe !== undefined ? rascunho.rpe : feita.rpe,
        notas: rascunho.notas ?? feita.notas,
        cargaVazia: false,
      }
    const sugerida = sugestao(
      item,
      ordem,
      ultimaVez.get(e.exercicioId) ?? [],
      progressoes.get(e.id),
    )
    const carga = rascunho.cargaKg ?? sugerida.cargaKg
    return {
      cargaKg: carga ?? 0,
      reps: rascunho.reps ?? sugerida.reps,
      modoCarga: e.modoCarga,
      // O RPE começa vazio em toda série (ADR-0039).
      rpe: rascunho.rpe ?? null,
      notas: rascunho.notas ?? '',
      cargaVazia: carga === null,
    }
  }

  function mudar(item: ExercicioEmExecucao, ordem: number, mudancas: Partial<ValoresSerie>) {
    const e = item.exercicioSessao
    // Numa série pendente, o modo vale para as próximas do exercício (ADR-0038): vai para o plano da sessão.
    if (mudancas.modoCarga && !item.feitas.has(ordem))
      void executar(() => mudarModoCarga(e.id, mudancas.modoCarga ?? e.modoCarga))
    const k = chave(e.id, ordem)
    setRascunhos((r) => ({ ...r, [k]: { ...r[k], ...mudancas } }))
    // O recado do aquecimento ("Defina a carga…") perde o sentido quando a série muda.
    if (avisos[e.id]) setAvisos(({ [e.id]: _, ...resto }) => resto)
  }

  function concluir(item: ExercicioEmExecucao, ordem: number) {
    const e = item.exercicioSessao
    const { cargaKg, reps, modoCarga, rpe, notas } = valoresDe(item, ordem)
    const k = chave(e.id, ordem)
    const correcao = item.feitas.has(ordem)
    // Ainda no toque: o navegador só libera o som do fim do descanso depois de um gesto (ADR-0040).
    if (!correcao) prepararSom()
    void executar(async () => {
      const serie = await concluirSerie(e.id, ordem, { cargaKg, reps, modoCarga, rpe, notas })
      // Recorde (ADR-0045): só numa série nova, contra o histórico antes dela. Corrigir não avisa de novo.
      if (!correcao) {
        const batidos = recordesDaSerie(serie, historico.get(e.exercicioId) ?? [])
        if (batidos.length > 0) {
          setRecorde({ id: e.id, serieId: serie.id, ordem, ...textoAvisoRecorde(batidos) })
          // Um pulso curto, diferente dos três do fim do descanso (ADR-0040).
          navigator.vibrate?.(120)
        } else setRecorde(null)
      }
      // Descanso automático só numa série nova; corrigir uma feita não mexe no timer (ADR-0040).
      const segundos = correcao ? null : descansoAposConcluir(lista, e.id, ordem)
      if (segundos !== null) await iniciarDescanso(sessao.id, serie.id, segundos)
      // Sem descanso agora (meio do superset, fim do treino): a série nova encerra o descanso anterior.
      else if (!correcao) await cancelarDescansoDe({ sessaoId: sessao.id })
      setRascunhos(({ [k]: _, ...resto }) => resto)
      setFoco(null)
      // Corrigir uma série feita não muda de exercício; concluir uma nova passa ao próximo (superset alterna).
      setAberto(correcao ? e.id : proximoAposConcluir(lista, e.id, ordem))
    })
  }

  function motivoDe(e: ExercicioEmExecucao['exercicioSessao']) {
    const motivo = progressoes.get(e.id)?.motivo
    return motivo ? textoMotivo(motivo, e.modoCarga) : null
  }

  /** Barra para a calculadora de anilhas e o aquecimento: só exercícios com equipamento Barra (ADR-0041). */
  function barraDe(exercicio: Exercicio | undefined) {
    if (exercicio?.equipamento !== 'barra' || !configuracoes || !tabela) return null
    return { pesoKg: configuracoes.pesoBarraKg, tabela }
  }

  /** Gera a rampa até a carga da 1ª série de trabalho e põe no começo do exercício (ADR-0041). */
  function gerarAquecimentoDe(item: ExercicioEmExecucao, exercicio: Exercicio | undefined) {
    const e = item.exercicioSessao
    const avisar = (texto: string) => setAvisos((a) => ({ ...a, [e.id]: texto }))
    const primeira = aquecimentosNoComeco(e.series)
    if (!exercicio || primeira >= e.series.length)
      return avisar('Sem série de trabalho para aquecer.')
    const trabalho = valoresDe(item, primeira)
    if (trabalho.cargaVazia || trabalho.cargaKg <= 0)
      return avisar('Defina a carga da 1ª série de trabalho antes.')
    const barra = trabalho.modoCarga === 'total' ? barraDe(exercicio) : null
    const series = gerarAquecimento({
      cargaTrabalhoKg: trabalho.cargaKg,
      repsTrabalho: trabalho.reps,
      equipamento: exercicio.equipamento,
      barra,
      incrementoKg: incrementoPadraoKg(exercicio.equipamento),
    })
    if (series.length === 0) return avisar('Carga leve: sem aquecimento.')
    void executar(async () => {
      await aplicarAquecimento(e.id, series)
      // As séries de trabalho mudaram de posição: os valores ainda não concluídos vão junto.
      const desloca = series.length - primeira
      setRascunhos((r) => {
        const novo: Rascunhos = {}
        for (const [k, v] of Object.entries(r)) {
          const [id, ordem] = k.split(':')
          if (id !== e.id) novo[k] = v
          else if (Number(ordem) >= primeira) novo[chave(e.id, Number(ordem) + desloca)] = v
        }
        return novo
      })
      setAvisos(({ [e.id]: _, ...resto }) => resto)
      setFoco(null)
      setAberto(e.id)
    })
  }

  function desfazer(item: ExercicioEmExecucao, feita: SerieExecutada) {
    const k = chave(item.exercicioSessao.id, feita.ordem)
    if (recorde?.serieId === feita.id) setRecorde(null)
    void executar(async () => {
      await desfazerSerie(feita.id)
      await cancelarDescansoDe({ serieId: feita.id })
      // Volta a pendente com os mesmos valores.
      setRascunhos((r) => ({
        ...r,
        [k]: {
          cargaKg: feita.cargaKg,
          reps: feita.reps,
          modoCarga: feita.modoCarga,
          rpe: feita.rpe,
          notas: feita.notas,
        },
      }))
      setFoco({ id: item.exercicioSessao.id, ordem: feita.ordem })
      setAberto(item.exercicioSessao.id)
    })
  }

  async function descartar() {
    setFolha(null)
    await executar(async () => {
      await descartarSessao(sessao.id)
      await cancelarDescansoDe({ sessaoId: sessao.id })
      navegar('/', { replace: true })
    })
  }

  async function finalizar() {
    setFolha(null)
    await executar(async () => {
      await finalizarSessao(sessao.id)
      await cancelarDescansoDe({ sessaoId: sessao.id })
      // O resumo pergunta se a ficha deve acompanhar o que mudou no treino (ADR-0065).
      navegar(`/treino/${sessao.id}/resumo`, { replace: true, state: { perguntarFicha: true } })
    })
  }

  const seriesFeitas = exercicios.flatMap((x) => x.feitas)
  const aerobicosFeitos = exercicios.flatMap((x) => x.aerobico ?? [])
  const todasFeitas = [...seriesFeitas, ...aerobicosFeitos]
  const exerciciosFeitos = exercicios.filter((x) => x.feitas.length > 0 || x.aerobico).length
  const aerobicosPendentes = exercicios.filter((x) => x.exercicio?.aerobico && !x.aerobico)
  // Tempo contado e não concluído: não entra no treino, então avisa antes de finalizar (ADR-0068).
  const comTempo = aerobicosPendentes.filter(
    (x) =>
      folha?.tipo === 'finalizar' &&
      decorridoMs(cronometros.get(x.exercicioSessao.id), folha.agora) >= 1000,
  )
  const avisoTempo = comTempo.length > 0 && (
    <p className="text-ouro">
      O cronômetro de {comTempo.map((x) => x.exercicio?.nome).join(' e ')} tem tempo que não foi
      concluído. Para salvar, volte e toque em Concluir.
    </p>
  )
  const pendentes = exercicios.reduce(
    (soma, x) => soma + Math.max(0, x.exercicioSessao.series.length - x.feitas.length),
    0,
  )
  const termino =
    folha?.tipo === 'finalizar' && todasFeitas.length > 0
      ? terminoDaSessao(todasFeitas, folha.agora)
      : null
  const abrirFinalizar = () => setFolha({ tipo: 'finalizar', agora: Date.now() })

  const daFolha =
    folha && 'id' in folha ? exercicios.find((x) => x.exercicioSessao.id === folha.id) : undefined
  const posicao = daFolha ? exercicios.indexOf(daFolha) : -1
  const fecharFolha = (tipo: Folha['tipo']) => () => setFolha((f) => (f?.tipo === tipo ? null : f))

  return (
    <Pagina
      titulo={titulo}
      voltar={botaoVoltar}
      acao={
        <>
          <Cronometro inicio={sessao.iniciadaEm} className="text-lg" />
          <BotaoIcone
            icone={IconeMenu}
            rotulo="Opções do treino"
            onClick={() => setFolha({ tipo: 'sessao' })}
          />
        </>
      }
    >
      <p className="-mt-2 text-sm text-texto-2 first-letter:uppercase">{contexto.join(' · ')}</p>
      {sessao.notas && (
        <button
          type="button"
          onClick={() => setFolha({ tipo: 'notaSessao' })}
          className="-mt-2 flex gap-2 text-left text-sm text-texto-2"
        >
          <IconeNota aria-hidden width={16} height={16} className="mt-0.5 shrink-0" />
          <span className="min-w-0 whitespace-pre-line">{sessao.notas}</span>
        </button>
      )}

      {exercicios.length === 0 ? (
        <EstadoVazio
          icone={IconeTreinar}
          titulo="Nenhum exercício ainda"
          texto="Adicione os exercícios que vai fazer."
        />
      ) : (
        <ol className="flex flex-col gap-2">
          {lista.map((item, i) => {
            const e = item.exercicioSessao
            const abertoAqui = e.id === idAberto
            const cadastro = exercicios[i]?.exercicio
            if (cadastro?.aerobico)
              return (
                <CardAerobico
                  key={e.id}
                  id={e.id}
                  exercicio={cadastro}
                  modalidade={cadastro.aerobico}
                  meta={e.metaAerobica}
                  notaFicha={e.notas}
                  feito={item.aerobico ?? null}
                  ultimo={ultimoAerobico.get(e.exercicioId)}
                  cronometro={cronometros.get(e.id)}
                  aberto={abertoAqui}
                  onAlternar={() => setAberto(abertoAqui ? NENHUM : e.id)}
                  onMenu={() => setFolha({ tipo: 'exercicio', id: e.id })}
                  onIniciar={() => {
                    setAberto(e.id)
                    void executar(async () => {
                      await iniciarCronometro(e.id)
                      await cancelarDescansoDe({ sessaoId: sessao.id })
                    })
                  }}
                  onPausar={() => void executar(() => pausarCronometro(e.id))}
                  onZerar={() => void executar(() => zerarCronometro(e.id))}
                  onConcluir={(valores) => {
                    const correcao = Boolean(item.aerobico)
                    void executar(async () => {
                      await concluirAerobico(e.id, valores)
                      if (!correcao) await cancelarDescansoDe({ sessaoId: sessao.id })
                      // Um registro novo passa ao exercício da vez; corrigir continua no mesmo.
                      setAberto(correcao ? e.id : null)
                    })
                  }}
                  onDesfazer={(feito) => {
                    setAberto(e.id)
                    void executar(() => excluirAerobico(feito.id))
                  }}
                />
              )
            const focoAqui = foco?.id === e.id ? foco.ordem : primeiraPendente(item)
            return (
              <CardExercicio
                key={e.id}
                item={item}
                exercicio={exercicios[i]?.exercicio}
                aberto={abertoAqui}
                foco={abertoAqui ? focoAqui : null}
                ultimaVez={resumoUltimaVez(ultimaVez.get(e.exercicioId) ?? [])}
                motivoProgressao={motivoDe(e)}
                valoresDe={(ordem) => valoresDe(item, ordem)}
                onAlternar={() => {
                  setFoco(null)
                  setAberto(abertoAqui ? NENHUM : e.id)
                }}
                onFocar={(ordem) => setFoco({ id: e.id, ordem })}
                onMudar={(ordem, m) => mudar(item, ordem, m)}
                onConcluir={(ordem) => concluir(item, ordem)}
                onDesfazer={(feita) => desfazer(item, feita)}
                onDetalhes={(ordem) => setFolha({ tipo: 'serie', id: e.id, ordem })}
                barra={barraDe(exercicios[i]?.exercicio)}
                onAnilhas={(ordem) => setFolha({ tipo: 'anilhas', id: e.id, ordem })}
                podeGerarAquecimento={item.feitas.size === 0 && e.series.length > 0}
                avisoAquecimento={avisos[e.id] ?? null}
                onGerarAquecimento={() => gerarAquecimentoDe(item, exercicios[i]?.exercicio)}
                onMenu={() => setFolha({ tipo: 'exercicio', id: e.id })}
                onExecucao={
                  imagensExecucao(e.exercicioId)
                    ? () => setFolha({ tipo: 'execucao', id: e.id })
                    : null
                }
                comRecorde={(serieId) => recordes.has(serieId)}
                avisoRecorde={recorde?.id === e.id ? recorde : null}
                onFecharAvisoRecorde={() => setRecorde(null)}
              />
            )
          })}
        </ol>
      )}

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      <Botao
        variante="secundario"
        icone={IconeMais}
        larguraTotal
        onClick={() => navegar(`/treino/${sessao.id}/adicionar`)}
      >
        Adicionar exercício
      </Botao>
      <Botao icone={IconeFinalizar} larguraTotal onClick={abrirFinalizar}>
        Finalizar treino
      </Botao>

      {/* Menu do treino */}
      <FolhaInferior
        aberta={folha?.tipo === 'sessao'}
        onFechar={fecharFolha('sessao')}
        titulo="Opções do treino"
      >
        <ul className="-mx-4">
          <ItemMenu
            icone={IconeNota}
            rotulo="Nota do treino"
            descricao={sessao.notas || 'Como foi, como estava, o que mudar.'}
            onClick={() => setFolha({ tipo: 'notaSessao' })}
          />
          <ItemMenu
            icone={IconeFinalizar}
            rotulo="Finalizar treino"
            descricao="Salva o que foi feito e mostra o resumo."
            onClick={abrirFinalizar}
          />
          <ItemMenu
            icone={IconeRemover}
            rotulo="Descartar treino"
            descricao="Apaga este treino e tudo o que foi feito nele."
            perigo
            onClick={() => setFolha({ tipo: 'descartar' })}
          />
        </ul>
      </FolhaInferior>

      <FolhaInferior
        aberta={folha?.tipo === 'finalizar'}
        onFechar={fecharFolha('finalizar')}
        titulo={todasFeitas.length > 0 ? 'Finalizar o treino?' : 'Nada foi feito ainda'}
      >
        {todasFeitas.length > 0 ? (
          <>
            <div className="flex flex-col gap-1 text-texto-2">
              <p>
                <span className="font-semibold text-texto">
                  {[
                    seriesFeitas.length > 0 &&
                      plural(seriesFeitas.length, 'série feita', 'séries feitas'),
                    aerobicosFeitos.length > 0 &&
                      plural(aerobicosFeitos.length, 'aeróbico', 'aeróbicos'),
                  ]
                    .filter(Boolean)
                    .join(' e ')}
                </span>{' '}
                em {plural(exerciciosFeitos, 'exercício', 'exercícios')}.
              </p>
              {pendentes > 0 && (
                <p>
                  {pendentes === 1
                    ? '1 série pendente fica de fora.'
                    : `${pendentes} séries pendentes ficam de fora.`}
                </p>
              )}
              {aerobicosPendentes.length > comTempo.length && (
                <p>
                  {aerobicosPendentes.length - comTempo.length === 1
                    ? '1 aeróbico pendente fica de fora.'
                    : `${aerobicosPendentes.length - comTempo.length} aeróbicos pendentes ficam de fora.`}
                </p>
              )}
              {avisoTempo}
              {termino?.esquecida && (
                <p className="text-ouro">
                  O treino termina no último registro, às {formatoHora.format(termino.terminadaEm)}.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Botao icone={IconeFinalizar} larguraTotal onClick={() => void finalizar()}>
                Finalizar
              </Botao>
              <Botao variante="fantasma" larguraTotal onClick={() => setFolha(null)}>
                Continuar treinando
              </Botao>
            </div>
          </>
        ) : (
          <>
            {avisoTempo}
            <p className="text-texto-2">
              Não há o que salvar. Para sair sem guardar este treino, descarte.
            </p>
            <div className="flex flex-col gap-2">
              <Botao variante="perigo" larguraTotal onClick={() => setFolha({ tipo: 'descartar' })}>
                Descartar treino
              </Botao>
              <Botao variante="fantasma" larguraTotal onClick={() => setFolha(null)}>
                Continuar treinando
              </Botao>
            </div>
          </>
        )}
      </FolhaInferior>

      <FolhaInferior
        aberta={folha?.tipo === 'descartar'}
        onFechar={fecharFolha('descartar')}
        titulo="Descartar o treino?"
      >
        <p className="text-texto-2">
          O treino e tudo o que foi feito nele serão apagados. A ficha não muda.
        </p>
        <div className="flex flex-col gap-2">
          <Botao variante="perigo" larguraTotal onClick={() => void descartar()}>
            Descartar
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={() => setFolha(null)}>
            Cancelar
          </Botao>
        </div>
      </FolhaInferior>

      {/* Menu de um exercício (ADR-0038): mexe só no treino; a ficha, só se confirmado ao finalizar (ADR-0065). */}
      <FolhaInferior
        aberta={folha?.tipo === 'exercicio'}
        onFechar={fecharFolha('exercicio')}
        titulo={daFolha?.exercicio?.nome ?? 'Exercício'}
      >
        {daFolha && (
          <ul className="-mx-4">
            {!daFolha.exercicio?.aerobico && (
              <>
                <ItemMenu
                  icone={IconeMais}
                  rotulo="Adicionar série"
                  descricao="Igual à última série planejada."
                  onClick={() => {
                    setFolha(null)
                    void executar(() => adicionarSerie(daFolha.exercicioSessao.id))
                  }}
                />
                <ItemMenu
                  icone={IconeMenos}
                  rotulo="Remover série"
                  descricao={
                    ultimaFeita(daFolha.exercicioSessao.series.length, daFolha.feitas)
                      ? 'Desfaça a última série para removê-la.'
                      : 'Tira a última série planejada.'
                  }
                  disabled={
                    daFolha.exercicioSessao.series.length === 0 ||
                    ultimaFeita(daFolha.exercicioSessao.series.length, daFolha.feitas)
                  }
                  onClick={() => {
                    setFolha(null)
                    void executar(() => removerSerie(daFolha.exercicioSessao.id))
                  }}
                />
                <ItemMenu
                  icone={IconeAquecimento}
                  rotulo="Gerar aquecimento"
                  descricao={
                    daFolha.feitas.length > 0
                      ? 'Só antes da primeira série do exercício.'
                      : 'Rampa até a carga da 1ª série de trabalho.'
                  }
                  disabled={daFolha.feitas.length > 0}
                  onClick={() => {
                    setFolha(null)
                    const item = lista.find(
                      (x) => x.exercicioSessao.id === daFolha.exercicioSessao.id,
                    )
                    if (item) gerarAquecimentoDe(item, daFolha.exercicio)
                  }}
                />
                <ItemMenu
                  icone={IconeNota}
                  rotulo="Nota do exercício"
                  descricao={daFolha.exercicioSessao.notas || 'Só neste treino; a ficha não muda.'}
                  onClick={() =>
                    setFolha({ tipo: 'notaExercicio', id: daFolha.exercicioSessao.id })
                  }
                />
              </>
            )}
            <ItemMenu
              icone={IconeVariacao}
              rotulo="Trocar por variação"
              descricao={daFolha.aerobico ? 'Desfaça o registro antes de trocar.' : undefined}
              disabled={daFolha.aerobico !== null}
              onClick={() => setFolha({ tipo: 'trocar', id: daFolha.exercicioSessao.id })}
            />
            <ItemMenu
              icone={IconeSubir}
              rotulo="Subir"
              disabled={posicao <= 0}
              onClick={() => {
                setFolha(null)
                void executar(() => moverExercicio(daFolha.exercicioSessao.id, -1))
              }}
            />
            <ItemMenu
              icone={IconeDescer}
              rotulo="Descer"
              disabled={posicao < 0 || posicao >= exercicios.length - 1}
              onClick={() => {
                setFolha(null)
                void executar(() => moverExercicio(daFolha.exercicioSessao.id, 1))
              }}
            />
            <ItemMenu
              icone={IconeRemover}
              rotulo="Remover do treino"
              perigo
              onClick={() => {
                const temTempo = cronometros.has(daFolha.exercicioSessao.id)
                if (daFolha.feitas.length > 0 || daFolha.aerobico || temTempo)
                  setFolha({ tipo: 'remover', id: daFolha.exercicioSessao.id })
                else {
                  setFolha(null)
                  void executar(() => removerExercicioSessao(daFolha.exercicioSessao.id))
                }
              }}
            />
          </ul>
        )}
      </FolhaInferior>

      <FolhaInferior
        aberta={folha?.tipo === 'trocar'}
        onFechar={fecharFolha('trocar')}
        titulo="Trocar por variação"
      >
        {daFolha && (
          <ListaVariacoes
            atual={daFolha.exercicio}
            biblioteca={biblioteca ?? []}
            onEscolher={(novo) => {
              setFolha(null)
              void executar(() => trocarExercicio(daFolha.exercicioSessao.id, novo))
            }}
          />
        )}
      </FolhaInferior>

      <FolhaInferior
        aberta={folha?.tipo === 'remover'}
        onFechar={fecharFolha('remover')}
        titulo="Remover do treino?"
      >
        <p className="text-texto-2">
          O que foi feito de {daFolha?.exercicio?.nome ?? 'este exercício'} neste treino também será
          apagado. A ficha só muda se você confirmar ao finalizar.
        </p>
        <div className="flex flex-col gap-2">
          <Botao
            variante="perigo"
            larguraTotal
            onClick={() => {
              setFolha(null)
              if (daFolha) void executar(() => removerExercicioSessao(daFolha.exercicioSessao.id))
            }}
          >
            Remover
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={() => setFolha(null)}>
            Cancelar
          </Botao>
        </div>
      </FolhaInferior>

      {/* Anilhas por lado da série (ADR-0041). */}
      <FolhaInferior
        aberta={folha?.tipo === 'anilhas'}
        onFechar={fecharFolha('anilhas')}
        titulo="Anilhas"
      >
        {folha?.tipo === 'anilhas' &&
          (() => {
            const item = lista.find((x) => x.exercicioSessao.id === folha.id)
            const barra = barraDe(daFolha?.exercicio)
            if (!item || !barra) return null
            const { cargaKg } = valoresDe(item, folha.ordem)
            return (
              <DetalheAnilhas
                cargaKg={cargaKg}
                barraKg={barra.pesoKg}
                montagem={montarCarga(cargaKg, barra.pesoKg, barra.tabela)}
                onUsar={(c) => {
                  setFolha(null)
                  mudar(item, folha.ordem, { cargaKg: c })
                }}
              />
            )
          })()}
      </FolhaInferior>

      {/* Animação da execução (ADR-0073). */}
      <FolhaInferior
        aberta={folha?.tipo === 'execucao'}
        onFechar={fecharFolha('execucao')}
        titulo={(folha?.tipo === 'execucao' && daFolha?.exercicio?.nome) || 'Execução'}
      >
        {folha?.tipo === 'execucao' && daFolha?.exercicio && (
          <div className="overflow-hidden rounded-2xl bg-fundo">
            <AnimacaoExercicio exercicioId={daFolha.exercicio.id} nome={daFolha.exercicio.nome} />
          </div>
        )}
      </FolhaInferior>

      {/* Tipo e nota de uma série (ADR-0039). */}
      <FolhaInferior
        aberta={folha?.tipo === 'serie'}
        onFechar={fecharFolha('serie')}
        titulo="Tipo e nota"
      >
        {folha?.tipo === 'serie' &&
          daFolha &&
          (() => {
            const item = lista.find((x) => x.exercicioSessao.id === folha.id)
            const plano = item?.exercicioSessao.series[folha.ordem]
            if (!item || !plano) return null
            const feita = item.feitas.get(folha.ordem)
            return (
              <div className="flex flex-col gap-5">
                <fieldset>
                  <legend className="mb-2 font-semibold">Tipo</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {TipoSerie.options.map((t) => (
                      <Chip
                        key={t}
                        ativo={plano.tipo === t}
                        onClick={() =>
                          void executar(() =>
                            mudarTipoSerie(item.exercicioSessao.id, folha.ordem, t),
                          )
                        }
                        className="justify-center px-2"
                      >
                        {rotuloTipoSerie[t]}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
                <EditorNota
                  key={`${folha.id}:${folha.ordem}`}
                  id="nota-serie"
                  rotulo="Nota da série"
                  inicial={valoresDe(item, folha.ordem).notas}
                  onSalvar={(texto) => {
                    setFolha(null)
                    if (feita) void executar(() => mudarNotaSerie(feita.id, texto))
                    else mudar(item, folha.ordem, { notas: texto.trim() })
                  }}
                />
              </div>
            )
          })()}
      </FolhaInferior>

      <FolhaInferior
        aberta={folha?.tipo === 'notaExercicio'}
        onFechar={fecharFolha('notaExercicio')}
        titulo={daFolha?.exercicio?.nome ?? 'Nota do exercício'}
      >
        {folha?.tipo === 'notaExercicio' && daFolha && (
          <EditorNota
            key={daFolha.exercicioSessao.id}
            id="nota-exercicio"
            rotulo="Nota do exercício neste treino"
            inicial={daFolha.exercicioSessao.notas}
            onSalvar={(texto) => {
              setFolha(null)
              void executar(() => mudarNotaExercicio(daFolha.exercicioSessao.id, texto))
            }}
          />
        )}
      </FolhaInferior>

      <FolhaInferior
        aberta={folha?.tipo === 'notaSessao'}
        onFechar={fecharFolha('notaSessao')}
        titulo="Nota do treino"
      >
        {folha?.tipo === 'notaSessao' && (
          <EditorNota
            id="nota-sessao"
            rotulo="Nota do treino"
            max={1000}
            inicial={sessao.notas}
            onSalvar={(texto) => {
              setFolha(null)
              void executar(() => mudarNotaSessao(sessao.id, texto))
            }}
          />
        )}
      </FolhaInferior>
    </Pagina>
  )
}

/** A última série planejada já foi feita? (então não dá para removê-la sem desfazer). */
function ultimaFeita(total: number, feitas: SerieExecutada[]): boolean {
  return total > 0 && feitas.some((f) => f.ordem === total - 1)
}

/** O exercício principal e as variações dele (ADR-0027), sem o atual e sem os arquivados. */
function ListaVariacoes({
  atual,
  biblioteca,
  onEscolher,
}: {
  atual: Exercicio | undefined
  biblioteca: Exercicio[]
  onEscolher: (novo: Exercicio) => void
}) {
  if (!atual) return <p className="text-texto-2">Exercício não encontrado.</p>
  const principal = atual.variacaoDeId ?? atual.id
  const opcoes = biblioteca
    .filter(
      (x) =>
        x.deletedAt === null &&
        !x.arquivado &&
        x.id !== atual.id &&
        (x.id === principal || x.variacaoDeId === principal),
    )
    .sort(
      (a, b) =>
        Number(b.id === principal) - Number(a.id === principal) || a.nome.localeCompare(b.nome),
    )
  if (opcoes.length === 0)
    return (
      <p className="text-texto-2">
        {atual.nome} não tem variações na biblioteca. Dá para cadastrar uma no detalhe do exercício.
      </p>
    )
  return (
    <ul className="-mx-4">
      {opcoes.map((x) => (
        <ItemMenu
          key={x.id}
          icone={IconeVariacao}
          rotulo={x.nome}
          descricao={x.id === principal ? 'Exercício principal' : undefined}
          onClick={() => onEscolher(x)}
        />
      ))}
    </ul>
  )
}
