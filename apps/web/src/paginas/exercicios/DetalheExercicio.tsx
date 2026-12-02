import {
  rotuloEquipamento,
  rotuloGrupoMuscular,
  rotuloModoCarga,
  type GrupoMuscular,
} from '@gymbro/shared'
import { useMemo } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { Etiqueta } from '../../ui/componentes/Chip'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { IconeExercicios, IconeVoltar } from '../../ui/icones'
import { filtrarExercicios } from './busca'
import { useExercicios } from './dados'
import { ItemExercicio } from './ItemExercicio'

/** Como o peso é anotado em cada modo (ADR-0024). */
const explicacaoModo = {
  total: 'O peso anotado é o total do movimento.',
  por_lado: 'O peso anotado é o de cada lado (ex.: cada halter).',
  unilateral: 'Um lado por vez: peso e reps de um lado.',
} as const

/** Detalhe do exercício: músculos, equipamento, modo de carga e variações (S1.4, ADR-0025). */
export function DetalheExercicio() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const local = useLocation()
  const exercicios = useExercicios()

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
    <Pagina titulo={exercicio.nome} voltar={botaoVoltar}>
      {exercicio.arquivado && (
        <p className="rounded-xl bg-superficie-alta px-4 py-3 text-sm text-texto-2">
          Exercício arquivado: não aparece na busca.
        </p>
      )}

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
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-texto-2">Equipamento</dt>
            <dd className="font-medium">{rotuloEquipamento[exercicio.equipamento]}</dd>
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

      {principal && (
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold">Variação de</h2>
          <ul className="overflow-hidden rounded-2xl border border-borda bg-superficie">
            <ItemExercicio exercicio={principal} />
          </ul>
        </section>
      )}

      {variacoes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold">Variações ({variacoes.length})</h2>
          <ul className="divide-y divide-borda overflow-hidden rounded-2xl border border-borda bg-superficie">
            {variacoes.map((v) => (
              <ItemExercicio key={v.id} exercicio={v} />
            ))}
          </ul>
        </section>
      )}

      <Card titulo="Histórico">
        <p className="text-texto-2">
          Quando você registrar treinos com este exercício, as últimas séries e os recordes aparecem
          aqui.
        </p>
      </Card>
    </Pagina>
  )
}
