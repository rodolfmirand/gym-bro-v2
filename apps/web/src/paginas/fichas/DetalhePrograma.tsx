import { indiceSemanaAtual, type SemanaPrograma } from '@gymbro/shared'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  adicionarDia,
  adicionarSemana,
  duplicarSemana,
  excluirPrograma,
  marcarDeload,
  MAX_SEMANAS,
  nomeSugeridoDia,
  removerSemana,
  useEstruturaPrograma,
} from '../../dados/programas'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { Chip } from '../../ui/componentes/Chip'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { CardAtivacao } from './CardAtivacao'
import { ItemDia } from './ItemDia'
import { RepeticaoSemanas } from './RepeticaoSemanas'
import { Interruptor } from '../../ui/componentes/Interruptor'
import { cx } from '../../ui/cx'
import {
  IconeDuplicar,
  IconeEditar,
  IconeFichas,
  IconeMais,
  IconeRemover,
  IconeVoltar,
} from '../../ui/icones'
import { caminhoDia, caminhoPrograma, juntar, plural } from './caminhos'
import { FolhaDia, primeiroDiaLivre } from './FolhaDia'
import { SemanaEmColunas } from './SemanaEmColunas'
import { useTelaLarga } from '../../ui/useTelaLarga'

/**
 * Estrutura do programa (S2.1, ADR-0028): semanas do mesociclo (com deload), e em cada semana os dias de treino
 * por dia da semana. A semana aberta fica no endereço (`?semana=2`). Tocar num dia abre o editor (S2.2).
 * No PC, os dias da semana ficam lado a lado e o dia aberto no painel define a semana (ADR-0055).
 */
export function DetalhePrograma() {
  const { id = '', diaId } = useParams()
  const largo = useTelaLarga()
  const navegar = useNavigate()
  const local = useLocation()
  const [parametros, setParametros] = useSearchParams()
  const estrutura = useEstruturaPrograma(id)
  const [novoDiaAberto, setNovoDiaAberto] = useState(false)
  const [confirmar, setConfirmar] = useState<'semana' | 'programa' | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  const voltar = () => (local.key === 'default' ? navegar('/fichas') : navegar(-1))
  const botaoVoltar = <BotaoIcone icone={IconeVoltar} rotulo="Voltar" onClick={voltar} />

  if (estrutura === undefined) return null
  if (estrutura === null)
    return (
      <Pagina titulo="Programa" voltar={botaoVoltar}>
        <EstadoVazio
          icone={IconeFichas}
          titulo="Programa não encontrado"
          texto="Ele pode ter sido excluído."
          acao={<Botao onClick={() => navegar('/fichas')}>Ver fichas</Botao>}
        />
      </Pagina>
    )

  const { programa, semanas, diasPorSemana, exerciciosPorDia } = estrutura
  // Sem `?semana`, abre a semana atual do programa ativo (ADR-0035); a de um inativo é a 1.
  const atualDoAtivo = programa.ativo ? indiceSemanaAtual(programa, semanas.length) : 0
  const pedida = Number(parametros.get('semana') ?? String(atualDoAtivo + 1))
  // Com um dia aberto no painel do PC, vale a semana dele.
  const semanaDoDia = diaId
    ? semanas.findIndex((s) => diasPorSemana.get(s.id)?.some((d) => d.id === diaId))
    : -1
  const indice =
    semanaDoDia >= 0
      ? semanaDoDia
      : Number.isInteger(pedida)
        ? Math.min(Math.max(pedida, 1), semanas.length) - 1
        : 0
  const semana = semanas[indice]
  const dias = semana ? (diasPorSemana.get(semana.id) ?? []) : []
  const deloads = semanas.filter((s) => s.deload).map((s) => s.ordem + 1)
  const usados = new Set(dias.map((d) => d.diaSemana).filter((d) => d !== null))

  const abrirSemana = (numero: number) =>
    diaId
      ? // Trocar de semana fecha o painel: o dia aberto é de outra semana.
        navegar(caminhoPrograma(programa.id, numero))
      : setParametros(numero !== atualDoAtivo + 1 ? { semana: String(numero) } : {}, {
          replace: true,
        })

  async function executar(acao: () => Promise<unknown>) {
    setErro(null)
    try {
      await acao()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  return (
    <Pagina
      titulo={programa.nome}
      larga={largo}
      voltar={botaoVoltar}
      acao={
        <BotaoIcone
          icone={IconeEditar}
          rotulo="Editar nome e descrição"
          onClick={() => navegar(`${caminhoPrograma(programa.id)}/editar`)}
        />
      }
    >
      {programa.descricao && (
        // Descrição grande rola por dentro; a altura corta uma linha ao meio para mostrar que há mais.
        <div
          tabIndex={0}
          role="region"
          aria-label="Descrição do programa"
          className="-mt-2 max-h-53 overflow-y-auto text-texto-2"
        >
          <p className="whitespace-pre-line">{programa.descricao}</p>
        </div>
      )}

      <CardAtivacao programa={programa} semanas={semanas} onErro={setErro} />

      <p className="text-sm text-texto-2">
        {plural(semanas.length, 'semana', 'semanas')}
        {deloads.length > 0 &&
          ` · deload na ${deloads.length === 1 ? 'semana' : 'semanas'} ${juntar(deloads.map(String))}`}
      </p>

      <RepeticaoSemanas programa={programa} total={semanas.length} onErro={setErro} />

      <SeletorSemanas
        semanas={semanas}
        atual={indice}
        onAbrir={abrirSemana}
        onAdicionar={() =>
          void executar(async () => {
            await adicionarSemana(programa.id)
            abrirSemana(semanas.length + 1)
          })
        }
      />

      {semana && largo && (
        <section aria-label={`Semana ${semana.ordem + 1}`} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <h2 className="text-lg font-semibold">Semana {semana.ordem + 1}</h2>
            <div className="w-72">
              <Interruptor
                rotulo="Semana de deload"
                ligado={semana.deload}
                onChange={(v) => void executar(() => marcarDeload(semana.id, v))}
              />
            </div>
            <div className="ml-auto flex gap-2">
              <Botao variante="secundario" icone={IconeMais} onClick={() => setNovoDiaAberto(true)}>
                Adicionar dia
              </Botao>
              <Botao
                variante="fantasma"
                icone={IconeDuplicar}
                disabled={semanas.length >= MAX_SEMANAS}
                onClick={() =>
                  void executar(async () => {
                    await duplicarSemana(semana.id)
                    abrirSemana(semanas.length + 1)
                  })
                }
              >
                Duplicar semana
              </Botao>
            </div>
          </div>
          {dias.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-borda py-10 text-center text-texto-2">
              Nenhum dia de treino nesta semana.
            </p>
          ) : (
            <SemanaEmColunas
              programaId={programa.id}
              semanaId={semana.id}
              dias={dias}
              onErro={setErro}
            />
          )}
        </section>
      )}

      {semana && !largo && (
        <Card titulo={`Semana ${semana.ordem + 1}`}>
          <Interruptor
            rotulo="Semana de deload"
            descricao="Semana mais leve, para recuperar."
            ligado={semana.deload}
            onChange={(v) => void executar(() => marcarDeload(semana.id, v))}
          />

          <h3 className="mt-4 mb-2 text-sm font-semibold text-texto-2">
            {dias.length === 0
              ? 'Dias de treino'
              : plural(dias.length, 'dia de treino', 'dias de treino')}
          </h3>
          {dias.length === 0 ? (
            <p className="py-4 text-center text-texto-2">Nenhum dia de treino nesta semana.</p>
          ) : (
            <ul className="-mx-4 divide-y divide-borda border-y border-borda">
              {dias.map((d) => (
                <ItemDia
                  key={d.id}
                  dia={d}
                  exercicios={exerciciosPorDia.get(d.id) ?? 0}
                  para={caminhoDia(programa.id, d.id)}
                />
              ))}
            </ul>
          )}
          <Botao
            variante="secundario"
            icone={IconeMais}
            larguraTotal
            className="mt-4"
            onClick={() => setNovoDiaAberto(true)}
          >
            Adicionar dia
          </Botao>
          <Botao
            variante="fantasma"
            icone={IconeDuplicar}
            larguraTotal
            className="mt-2"
            disabled={semanas.length >= MAX_SEMANAS}
            onClick={() =>
              void executar(async () => {
                await duplicarSemana(semana.id)
                abrirSemana(semanas.length + 1)
              })
            }
          >
            Duplicar a semana {semana.ordem + 1}
          </Botao>
        </Card>
      )}

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      <div className="mt-2 flex flex-col gap-2 lg:flex-row lg:justify-end">
        {semana && semanas.length > 1 && (
          <Botao
            variante="fantasma"
            icone={IconeRemover}
            larguraTotal
            className="lg:w-auto"
            onClick={() => setConfirmar('semana')}
          >
            Remover a semana {semana.ordem + 1}
          </Botao>
        )}
        <Botao
          variante="perigo"
          icone={IconeRemover}
          larguraTotal
          className="lg:w-auto"
          onClick={() => setConfirmar('programa')}
        >
          Excluir programa
        </Botao>
      </div>

      {semana && (
        <FolhaDia
          // `key` zera o formulário a cada abertura, com o nome sugerido certo.
          key={`${semana.id}-${dias.length}-${novoDiaAberto}`}
          aberta={novoDiaAberto}
          onFechar={() => setNovoDiaAberto(false)}
          titulo="Novo dia de treino"
          rotuloBotao="Adicionar"
          inicial={{ nome: nomeSugeridoDia(dias.length), diaSemana: primeiroDiaLivre(usados) }}
          usados={usados}
          onSalvar={(dados) => adicionarDia(semana, dados)}
        />
      )}

      <FolhaInferior
        aberta={confirmar !== null}
        onFechar={() => setConfirmar(null)}
        titulo={
          confirmar === 'programa'
            ? 'Excluir programa?'
            : `Remover a semana ${(semana?.ordem ?? 0) + 1}?`
        }
      >
        <p className="text-texto-2">
          {confirmar === 'programa'
            ? `"${programa.nome}" e todas as semanas, dias e exercícios dele serão excluídos. Os treinos já feitos continuam no histórico.`
            : 'Os dias e exercícios desta semana serão excluídos e as semanas seguintes sobem uma posição.'}
        </p>
        <div className="flex flex-col gap-2">
          <Botao
            variante="perigo"
            larguraTotal
            onClick={() => {
              const alvo = confirmar
              setConfirmar(null)
              if (alvo === 'programa')
                void executar(async () => {
                  await excluirPrograma(programa.id)
                  navegar('/fichas', { replace: true })
                })
              else if (semana)
                void executar(async () => {
                  await removerSemana(semana.id)
                  abrirSemana(Math.max(1, indice))
                })
            }}
          >
            {confirmar === 'programa' ? 'Excluir' : 'Remover'}
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={() => setConfirmar(null)}>
            Cancelar
          </Botao>
        </div>
      </FolhaInferior>
    </Pagina>
  )
}

function SeletorSemanas({
  semanas,
  atual,
  onAbrir,
  onAdicionar,
}: {
  semanas: SemanaPrograma[]
  atual: number
  onAbrir: (numero: number) => void
  onAdicionar: () => void
}) {
  const lista = useRef<HTMLDivElement>(null)
  // Muda quando semanas entram, saem ou viram deload (o chip fica mais largo).
  const formato = semanas.map((s) => (s.deload ? 'd' : 's')).join('')

  // Mantém a semana aberta à vista quando a lista rola (ex.: depois de adicionar a 8ª semana). Rola só a lista, de
  // lado: o scrollIntoView também desceria a página.
  useEffect(() => {
    const chip = lista.current?.querySelector('[aria-current="true"]')
    if (!lista.current || !chip) return
    const area = lista.current.getBoundingClientRect()
    const c = chip.getBoundingClientRect()
    const MARGEM = 16
    if (c.left < area.left + MARGEM) lista.current.scrollLeft += c.left - area.left - MARGEM
    else if (c.right > area.right - MARGEM)
      lista.current.scrollLeft += c.right - area.right + MARGEM
  }, [atual, formato])

  return (
    <div
      ref={lista}
      role="group"
      aria-label="Semanas"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
    >
      {semanas.map((s, i) => (
        <Chip
          key={s.id}
          ativo={i === atual}
          aria-pressed={undefined}
          aria-current={i === atual}
          onClick={() => onAbrir(i + 1)}
          aria-label={`Semana ${i + 1}${s.deload ? ', deload' : ''}`}
        >
          Sem. {i + 1}
          {s.deload && (
            <span
              className={cx(
                'rounded-full px-1.5 text-xs font-semibold',
                i === atual ? 'bg-fundo/20' : 'bg-ouro/15 text-ouro',
              )}
            >
              Deload
            </span>
          )}
        </Chip>
      ))}
      <Chip
        onClick={onAdicionar}
        disabled={semanas.length >= MAX_SEMANAS}
        aria-label="Adicionar semana (copia a última)"
        className="disabled:opacity-40"
      >
        <IconeMais aria-hidden width={16} height={16} />
        Semana
      </Chip>
    </div>
  )
}
