import { useNavigate, useParams } from 'react-router'
import { adicionarExerciciosSessao, useSessao } from '../../dados/sessoes'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { IconeTreinar } from '../../ui/icones'
import { SeletorBase } from '../fichas/SeletorExercicios'

/**
 * "Adicionar exercício" no treino em andamento (S3.2, ADR-0038): o mesmo seletor da ficha; os escolhidos entram
 * no fim do treino com a prescrição padrão, sem mexer na ficha.
 */
export function AdicionarExercicioSessao() {
  const { id } = useParams()
  const navegar = useNavigate()
  const dados = useSessao(id)

  if (dados === undefined) return null
  if (dados === null)
    return (
      <Pagina titulo="Adicionar exercícios">
        <EstadoVazio
          icone={IconeTreinar}
          titulo="Treino não encontrado"
          texto="Ele pode ter sido descartado."
          acao={<Botao onClick={() => navegar('/')}>Ir para Treinar</Botao>}
        />
      </Pagina>
    )

  const { sessao, titulo, exercicios } = dados
  return (
    <SeletorBase
      subtitulo={`Para o treino de hoje: ${titulo}`}
      jaUsados={new Set(exercicios.map((e) => e.exercicioSessao.exercicioId))}
      rotuloJaUsado="Já no treino"
      caminhoSaida={`/treino/${sessao.id}`}
      onAdicionar={(escolhidos) => adicionarExerciciosSessao(sessao.id, escolhidos)}
    />
  )
}
