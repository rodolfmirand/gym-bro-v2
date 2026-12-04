import { rotuloTipoSerie, TipoSerie, type Exercicio, type SerieExecutada } from '@gymbro/shared'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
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
import {
  adicionarSerie,
  concluirSerie,
  descartarSessao,
  desfazerSerie,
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
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Chip } from '../../ui/componentes/Chip'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import {
  IconeDescer,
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
import { useExercicios } from '../exercicios/dados'
import { ItemMenu } from '../fichas/ItemMenu'
import { CardExercicio, type ValoresTela } from './CardExercicio'

const formatoHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

type Folha =
  | { tipo: 'sessao' }
  | { tipo: 'descartar' }
  | { tipo: 'exercicio'; id: string }
  | { tipo: 'trocar'; id: string }
  | { tipo: 'remover'; id: string }
  | { tipo: 'serie'; id: string; ordem: number }
  | { tipo: 'notaExercicio'; id: string }
  | { tipo: 'notaSessao' }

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

  const botaoVoltar = (
    <BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={() => navegar('/')} />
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

  const { sessao, titulo, programa, semana, exercicios, ultimaVez } = dados
  const contexto = [
    programa?.nome,
    semana && `semana ${semana.ordem + 1}`,
    sessao.deload && 'deload',
    `começou às ${formatoHora.format(sessao.iniciadaEm)}`,
  ].filter(Boolean)

  const lista: ExercicioEmExecucao[] = exercicios.map(({ exercicioSessao, feitas }) => ({
    exercicioSessao,
    feitas: new Map(feitas.map((f) => [f.ordem, f])),
  }))
  const daVez = exercicioDaVez(lista)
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
    const sugerida = sugestao(item, ordem, ultimaVez.get(e.exercicioId) ?? [])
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

  function desfazer(item: ExercicioEmExecucao, feita: SerieExecutada) {
    const k = chave(item.exercicioSessao.id, feita.ordem)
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

  const daFolha =
    folha && 'id' in folha ? exercicios.find((x) => x.exercicioSessao.id === folha.id) : undefined
  const posicao = daFolha ? exercicios.indexOf(daFolha) : -1
  const fecharFolha = (tipo: Folha['tipo']) => () => setFolha((f) => (f?.tipo === tipo ? null : f))

  return (
    <Pagina
      titulo={titulo}
      voltar={botaoVoltar}
      acao={
        <BotaoIcone
          icone={IconeMenu}
          rotulo="Opções do treino"
          onClick={() => setFolha({ tipo: 'sessao' })}
        />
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
          <span className="min-w-0 break-words whitespace-pre-line">{sessao.notas}</span>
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
            const focoAqui = foco?.id === e.id ? foco.ordem : primeiraPendente(item)
            return (
              <CardExercicio
                key={e.id}
                item={item}
                exercicio={exercicios[i]?.exercicio}
                aberto={abertoAqui}
                foco={abertoAqui ? focoAqui : null}
                ultimaVez={resumoUltimaVez(ultimaVez.get(e.exercicioId) ?? [])}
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
                onMenu={() => setFolha({ tipo: 'exercicio', id: e.id })}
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
            icone={IconeRemover}
            rotulo="Descartar treino"
            descricao="Apaga este treino e as séries feitas nele."
            perigo
            onClick={() => setFolha({ tipo: 'descartar' })}
          />
        </ul>
      </FolhaInferior>

      <FolhaInferior
        aberta={folha?.tipo === 'descartar'}
        onFechar={fecharFolha('descartar')}
        titulo="Descartar o treino?"
      >
        <p className="text-texto-2">
          O treino e as séries feitas nele serão apagados. A ficha não muda.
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

      {/* Menu de um exercício (ADR-0038): mexe só no treino, nunca na ficha. */}
      <FolhaInferior
        aberta={folha?.tipo === 'exercicio'}
        onFechar={fecharFolha('exercicio')}
        titulo={daFolha?.exercicio?.nome ?? 'Exercício'}
      >
        {daFolha && (
          <ul className="-mx-4">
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
              icone={IconeNota}
              rotulo="Nota do exercício"
              descricao={daFolha.exercicioSessao.notas || 'Só neste treino; a ficha não muda.'}
              onClick={() => setFolha({ tipo: 'notaExercicio', id: daFolha.exercicioSessao.id })}
            />
            <ItemMenu
              icone={IconeVariacao}
              rotulo="Trocar por variação"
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
                if (daFolha.feitas.length > 0)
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
          As séries feitas de {daFolha?.exercicio?.nome ?? 'este exercício'} neste treino também
          serão apagadas. A ficha não muda.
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

/** Campo de nota com "Salvar" (ADR-0039). O texto só é gravado ao salvar. */
function EditorNota({
  id,
  rotulo,
  inicial,
  max = 500,
  onSalvar,
}: {
  id: string
  rotulo: string
  inicial: string
  max?: number
  onSalvar: (texto: string) => void
}) {
  const [texto, setTexto] = useState(inicial)
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="font-semibold">
        {rotulo}
      </label>
      <textarea
        id={id}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={max}
        rows={3}
        placeholder="Ex.: pegada mais aberta, dor no ombro, subir a carga…"
        className="w-full rounded-xl border border-borda bg-superficie px-4 py-3 text-base placeholder:text-texto-2 focus:border-ouro focus:outline-none"
      />
      <Botao larguraTotal onClick={() => onSalvar(texto)}>
        Salvar
      </Botao>
    </div>
  )
}
