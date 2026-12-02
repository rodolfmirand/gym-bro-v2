import {
  DiaSemana,
  rotuloCurtoDiaSemana,
  rotuloDiaSemana,
  type DiaTreino,
  type SemanaPrograma,
} from '@gymbro/shared'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  adicionarDia,
  adicionarSemana,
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
import { Interruptor } from '../../ui/componentes/Interruptor'
import { cx } from '../../ui/cx'
import { IconeEditar, IconeFichas, IconeMais, IconeRemover, IconeVoltar } from '../../ui/icones'
import { caminhoPrograma, plural } from './caminhos'

const diasDaSemana = DiaSemana.options

/**
 * Estrutura do programa (S2.1, ADR-0028): semanas do mesociclo (com deload), e em cada semana os dias de treino
 * por dia da semana. A semana aberta fica no endereço (`?semana=2`).
 */
export function DetalhePrograma() {
  const { id = '' } = useParams()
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
  const pedida = Number(parametros.get('semana') ?? '1')
  const indice = Number.isInteger(pedida) ? Math.min(Math.max(pedida, 1), semanas.length) - 1 : 0
  const semana = semanas[indice]
  const dias = semana ? (diasPorSemana.get(semana.id) ?? []) : []
  const deloads = semanas.filter((s) => s.deload).map((s) => s.ordem + 1)

  const abrirSemana = (numero: number) =>
    setParametros(numero > 1 ? { semana: String(numero) } : {}, { replace: true })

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
        <p className="-mt-2 whitespace-pre-line text-texto-2">{programa.descricao}</p>
      )}

      <p className="text-sm text-texto-2">
        {plural(semanas.length, 'semana', 'semanas')}
        {deloads.length > 0 &&
          ` · deload na ${deloads.length === 1 ? 'semana' : 'semanas'} ${juntar(deloads.map(String))}`}
        {semanas.length > 1 && ' · depois da última, o ciclo recomeça'}
      </p>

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

      {semana && (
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
                <ItemDia key={d.id} dia={d} exercicios={exerciciosPorDia.get(d.id) ?? 0} />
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
        </Card>
      )}

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      <div className="mt-2 flex flex-col gap-2">
        {semana && semanas.length > 1 && (
          <Botao
            variante="fantasma"
            icone={IconeRemover}
            larguraTotal
            onClick={() => setConfirmar('semana')}
          >
            Remover a semana {semana.ordem + 1}
          </Botao>
        )}
        <Botao
          variante="perigo"
          icone={IconeRemover}
          larguraTotal
          onClick={() => setConfirmar('programa')}
        >
          Excluir programa
        </Botao>
      </div>

      {semana && (
        <NovoDia
          // `key` zera o formulário a cada abertura, com o nome sugerido certo.
          key={`${semana.id}-${dias.length}-${novoDiaAberto}`}
          aberta={novoDiaAberto}
          onFechar={() => setNovoDiaAberto(false)}
          semana={semana}
          dias={dias}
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

  // Mantém a semana aberta à vista quando a lista rola (ex.: depois de adicionar a 8ª semana).
  useEffect(() => {
    lista.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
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

function ItemDia({ dia, exercicios }: { dia: DiaTreino; exercicios: number }) {
  return (
    <li className="flex min-h-16 items-center gap-3 px-4 py-2">
      <span
        className={cx(
          'flex size-12 shrink-0 items-center justify-center rounded-xl text-sm font-semibold',
          dia.diaSemana ? 'bg-ouro/15 text-ouro' : 'bg-superficie-alta text-texto-2',
        )}
        aria-hidden
      >
        {dia.diaSemana ? rotuloCurtoDiaSemana[dia.diaSemana] : '—'}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{dia.nome}</p>
        <p className="text-sm text-texto-2">
          {dia.diaSemana ? rotuloDiaSemana[dia.diaSemana] : 'Sem dia fixo'} ·{' '}
          {exercicios === 0 ? 'sem exercícios' : plural(exercicios, 'exercício', 'exercícios')}
        </p>
      </div>
    </li>
  )
}

function NovoDia({
  aberta,
  onFechar,
  semana,
  dias,
}: {
  aberta: boolean
  onFechar: () => void
  semana: SemanaPrograma
  dias: DiaTreino[]
}) {
  const usados = new Set(dias.map((d) => d.diaSemana).filter(Boolean))
  const [nome, setNome] = useState(nomeSugeridoDia(dias.length))
  const [diaSemana, setDiaSemana] = useState<DiaSemana | null>(
    diasDaSemana.find((d) => !usados.has(d)) ?? null,
  )
  const [erro, setErro] = useState<string | null>(null)

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    if (!nome.trim()) {
      setErro('Dê um nome ao dia.')
      return
    }
    try {
      await adicionarDia(semana, { nome, diaSemana })
      onFechar()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  return (
    <FolhaInferior aberta={aberta} onFechar={onFechar} titulo="Novo dia de treino">
      <form onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="nome-dia" className="font-semibold">
            Nome
          </label>
          <input
            id="nome-dia"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value)
              setErro(null)
            }}
            onFocus={(e) => e.currentTarget.select()}
            maxLength={80}
            autoComplete="off"
            autoCapitalize="sentences"
            aria-invalid={Boolean(erro)}
            className={cx(
              'h-12 w-full rounded-xl border bg-superficie px-4 text-base focus:outline-none',
              erro ? 'border-alerta' : 'border-borda focus:border-ouro',
            )}
          />
          {erro && (
            <p role="alert" className="text-sm text-alerta">
              {erro}
            </p>
          )}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-semibold">Dia da semana</legend>
          <div className="grid grid-cols-4 gap-2">
            {diasDaSemana.map((d) => {
              const ocupado = usados.has(d)
              return (
                <Chip
                  key={d}
                  ativo={diaSemana === d}
                  disabled={ocupado}
                  onClick={() => setDiaSemana(d)}
                  aria-label={`${rotuloDiaSemana[d]}${ocupado ? ', já tem treino' : ''}`}
                  className="justify-center disabled:opacity-35"
                >
                  {rotuloCurtoDiaSemana[d]}
                </Chip>
              )
            })}
            <Chip
              ativo={diaSemana === null}
              onClick={() => setDiaSemana(null)}
              className="col-span-4 justify-center"
            >
              Sem dia fixo (rodízio)
            </Chip>
          </div>
        </fieldset>

        <Botao type="submit" larguraTotal>
          Adicionar
        </Botao>
      </form>
    </FolhaInferior>
  )
}

/** "1, 2 e 4". */
function juntar(itens: string[]): string {
  return itens.length <= 1 ? (itens[0] ?? '') : `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`
}
