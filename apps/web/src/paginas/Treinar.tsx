import { rotuloDiaSemana, type DiaTreino } from '@gymbro/shared'
import { Link, useNavigate } from 'react-router'
import { useEditorDia, useProgramaAtivo } from '../dados/programas'
import { planoDeHoje } from '../dados/treinoDoDia'
import { Pagina } from '../layout/Pagina'
import { IconeMusculo } from '../ui/anatomia/IconeMusculo'
import { Botao } from '../ui/componentes/Botao'
import { Card } from '../ui/componentes/Card'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { IconeAvancar, IconeFichas, IconeTreinar } from '../ui/icones'
import { TagEquipamento } from '../ui/TagEquipamento'
import { caminhoDia, caminhoPrograma } from './fichas/caminhos'
import { ItemDia } from './fichas/ItemDia'
import { resumoPrescricao } from './fichas/prescricao'

/**
 * Aba Treinar (S2.6, ADR-0035): o treino de hoje do programa ativo, pela semana atual e pelo dia da semana.
 * Começar e registrar o treino entra na S3.1.
 */
export function Treinar() {
  const navegar = useNavigate()
  const estrutura = useProgramaAtivo()

  if (estrutura === undefined) return null
  if (estrutura === null)
    return (
      <Pagina titulo="Treinar">
        <EstadoVazio
          icone={IconeTreinar}
          titulo="Nenhum programa ativo"
          texto="Ative um programa na aba Fichas e o treino do dia aparece aqui."
          acao={
            <Botao variante="secundario" icone={IconeFichas} onClick={() => navegar('/fichas')}>
              Ir para Fichas
            </Botao>
          }
        />
      </Pagina>
    )

  const { programa, semanas, diasPorSemana, exerciciosPorDia } = estrutura
  const plano = planoDeHoje(semanas, diasPorSemana, programa.inicioEm)
  const outros = plano.dias.filter((d) => d.id !== plano.hoje?.id)
  const linkPrograma = caminhoPrograma(programa.id)

  return (
    <Pagina titulo="Treinar">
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
      ) : plano.hoje ? (
        <TreinoDeHoje programaId={programa.id} dia={plano.hoje} />
      ) : (
        !plano.rodizio && (
          <Card titulo="Hoje é descanso">
            {plano.proximo ? (
              <Link
                to={caminhoDia(programa.id, plano.proximo.dia.id)}
                className="-mx-4 -mb-4 flex min-h-14 items-center gap-3 border-t border-borda px-4 py-3 active:bg-superficie-alta"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-texto-2">Próximo treino</span>
                  <span className="block font-medium">
                    {textoProximo(
                      plano.proximo.dia,
                      plano.proximo.semanaQueVem && semanas.length > 1
                        ? plano.proximo.indiceSemana + 1
                        : null,
                    )}
                  </span>
                </span>
                <IconeAvancar
                  aria-hidden
                  width={20}
                  height={20}
                  className="shrink-0 text-texto-2"
                />
              </Link>
            ) : (
              <p className="text-sm text-texto-2">Nenhum treino com dia da semana marcado.</p>
            )}
          </Card>
        )
      )}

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
                para={caminhoDia(programa.id, d.id)}
              />
            ))}
          </ul>
        </section>
      )}
    </Pagina>
  )
}

/** "Quarta · Pull A", ou "Segunda · Push A, semana 3" quando o próximo treino já é na outra semana. */
function textoProximo(dia: DiaTreino, semana: number | null): string {
  const quando = dia.diaSemana ? `${rotuloDiaSemana[dia.diaSemana]} · ` : ''
  return `${quando}${dia.nome}${semana !== null ? `, semana ${semana}` : ''}`
}

/** Card do treino de hoje: os exercícios com a prescrição (ícone de músculo e tag de equipamento, ADR-0033). */
function TreinoDeHoje({ programaId, dia }: { programaId: string; dia: DiaTreino }) {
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
      <Botao
        variante="secundario"
        icone={IconeFichas}
        larguraTotal
        className="mt-4"
        onClick={() => navegar(caminhoDia(programaId, dia.id))}
      >
        Ver na ficha
      </Botao>
    </Card>
  )
}
