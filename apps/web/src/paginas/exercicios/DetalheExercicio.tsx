import {
  rotuloEquipamento,
  rotuloGrupoMuscular,
  rotuloModalidade,
  rotuloModoCarga,
  type GrupoMuscular,
} from '@gymbro/shared'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { repositorio } from '../../dados/repositorio'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { classeLista } from '../../ui/componentes/Lista'
import { Etiqueta } from '../../ui/componentes/Chip'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { AnimacaoExercicio } from '../../ui/AnimacaoExercicio'
import { IconeEquipamento } from '../../ui/IconeEquipamento'
import { IconeModalidade } from '../../ui/IconeModalidade'
import {
  IconeArquivar,
  IconeEditar,
  IconeExercicios,
  IconeRestaurar,
  IconeVariacao,
  IconeVoltar,
} from '../../ui/icones'
import { filtrarExercicios } from './busca'
import { CardHistorico } from './CardHistorico'
import { CardHistoricoAerobico } from './CardHistoricoAerobico'
import { CardRecordes } from './CardRecordes'
import { caminhoExercicio, explicacaoModo, useExercicios } from './dados'
import { ItemExercicio } from './ItemExercicio'

/**
 * Detalhe do exercício: músculos, equipamento, modo de carga e variações (S1.4, ADR-0025); editar, criar variação,
 * arquivar e restaurar (S1.5, ADR-0027).
 */
export function DetalheExercicio() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const local = useLocation()
  const exercicios = useExercicios()
  const [mudandoArquivo, setMudandoArquivo] = useState(false)

  const exercicio = exercicios?.find((e) => e.id === id && e.deletedAt === null)
  const principal = exercicio?.variacaoDeId
    ? exercicios?.find((e) => e.id === exercicio.variacaoDeId && e.deletedAt === null)
    : undefined
  const variacoes = useMemo(
    () =>
      exercicios
        ? filtrarExercicios(
            exercicios.filter((e) => e.variacaoDeId === id),
            { texto: '', grupo: null, equipamento: null },
          )
        : [],
    [exercicios, id],
  )

  // Aberto direto pelo endereço não há para onde voltar no app: vai para a lista.
  const voltar = () => (local.key === 'default' ? navegar('/exercicios') : navegar(-1))
  const botaoVoltar = <BotaoIcone icone={IconeVoltar} rotulo="Voltar" onClick={voltar} />

  if (exercicios === undefined) return null

  if (!exercicio) {
    return (
      <Pagina titulo="Exercício" voltar={botaoVoltar}>
        <EstadoVazio
          icone={IconeExercicios}
          titulo="Exercício não encontrado"
          texto="Ele pode ter sido excluído."
          acao={<Botao onClick={() => navegar('/exercicios')}>Ver exercícios</Botao>}
        />
      </Pagina>
    )
  }

  const doUsuario = exercicio.origem === 'usuario'

  async function alternarArquivo() {
    if (!exercicio) return
    setMudandoArquivo(true)
    try {
      await repositorio.editar('exercicios', exercicio.id, { arquivado: !exercicio.arquivado })
    } finally {
      setMudandoArquivo(false)
    }
  }

  const etiquetas = (musculos: GrupoMuscular[], destaque?: boolean) => (
    <div className="flex flex-wrap gap-2">
      {musculos.map((m) => (
        <Etiqueta key={m} destaque={destaque}>
          {rotuloGrupoMuscular[m]}
        </Etiqueta>
      ))}
    </div>
  )

  return (
    <Pagina
      titulo={exercicio.nome}
      voltar={botaoVoltar}
      acao={
        doUsuario && (
          <BotaoIcone
            icone={IconeEditar}
            rotulo="Editar exercício"
            onClick={() => navegar(`${caminhoExercicio(exercicio.id)}/editar`)}
          />
        )
      }
    >
      {(doUsuario || exercicio.arquivado) && (
        <div className="-mt-2 flex flex-wrap gap-2">
          {doUsuario && <Etiqueta destaque>Personalizado</Etiqueta>}
          {exercicio.arquivado && <Etiqueta>Arquivado: não aparece na busca</Etiqueta>}
        </div>
      )}

      <AnimacaoExercicio exercicioId={exercicio.id} nome={exercicio.nome} />

      {exercicio.aerobico ? (
        <Card>
          <dl className="flex items-center justify-between gap-4">
            <dt className="text-texto-2">Aeróbico</dt>
            <dd className="flex items-center gap-2 font-medium">
              <IconeModalidade modalidade={exercicio.aerobico} tamanho={20} className="text-ouro" />
              {rotuloModalidade[exercicio.aerobico]}
            </dd>
          </dl>
        </Card>
      ) : (
        <>
          <Card titulo="Músculos">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <h3 className="text-sm text-texto-2">Principais</h3>
                {etiquetas(exercicio.musculosPrimarios, true)}
              </div>
              {exercicio.musculosSecundarios.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm text-texto-2">Secundários</h3>
                  {etiquetas(exercicio.musculosSecundarios)}
                </div>
              )}
            </div>
          </Card>

          <Card>
            <dl className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-texto-2">Equipamento</dt>
                <dd className="flex items-center gap-2 font-medium">
                  <IconeEquipamento
                    equipamento={exercicio.equipamento}
                    tamanho={20}
                    className="text-ouro"
                  />
                  {rotuloEquipamento[exercicio.equipamento]}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-texto-2">Carga</dt>
                  <dd className="font-medium">{rotuloModoCarga[exercicio.modoCargaPadrao]}</dd>
                </div>
                <p className="text-sm text-texto-2">{explicacaoModo[exercicio.modoCargaPadrao]}</p>
              </div>
            </dl>
          </Card>
        </>
      )}

      {exercicio.notas && (
        <Card titulo="Notas">
          <p className="whitespace-pre-line text-texto-2">{exercicio.notas}</p>
        </Card>
      )}

      {principal && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold tracking-wider text-texto-2 uppercase">
            Variação de
          </h2>
          <ul className={classeLista}>
            <ItemExercicio exercicio={principal} />
          </ul>
        </section>
      )}

      {variacoes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold tracking-wider text-texto-2 uppercase">
            Variações ({variacoes.length})
          </h2>
          <ul className={classeLista}>
            {variacoes.map((v) => (
              <ItemExercicio key={v.id} exercicio={v} />
            ))}
          </ul>
        </section>
      )}

      {exercicio.aerobico ? (
        <CardHistoricoAerobico exercicioId={exercicio.id} modalidade={exercicio.aerobico} />
      ) : (
        <>
          <CardRecordes exercicioId={exercicio.id} />
          <CardHistorico exercicioId={exercicio.id} />
        </>
      )}

      <div className="flex flex-col gap-2">
        <Botao
          variante="secundario"
          icone={IconeVariacao}
          larguraTotal
          onClick={() => navegar(`/exercicios/novo?variacaoDe=${encodeURIComponent(exercicio.id)}`)}
        >
          Criar variação
        </Botao>
        <Botao
          variante="fantasma"
          icone={exercicio.arquivado ? IconeRestaurar : IconeArquivar}
          larguraTotal
          disabled={mudandoArquivo}
          onClick={alternarArquivo}
        >
          {exercicio.arquivado ? 'Restaurar exercício' : 'Arquivar exercício'}
        </Botao>
      </div>
    </Pagina>
  )
}
