import { useLocation, useNavigate } from 'react-router'
import { Pagina } from '../../layout/Pagina'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { IconeArquivar, IconeVoltar } from '../../ui/icones'
import { useExercicios } from './dados'
import { ListaDeExercicios } from './ItemExercicio'

/** Exercícios arquivados: somem da busca, mas podem ser restaurados pelo detalhe (S1.5, ADR-0027). */
export function ExerciciosArquivados() {
  const navegar = useNavigate()
  const local = useLocation()
  const exercicios = useExercicios()
  const arquivados = (exercicios ?? [])
    .filter((e) => e.deletedAt === null && e.arquivado)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const voltar = () => (local.key === 'default' ? navegar('/exercicios') : navegar(-1))

  return (
    <Pagina
      titulo="Arquivados"
      voltar={<BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />}
    >
      {exercicios === undefined ? null : arquivados.length === 0 ? (
        <EstadoVazio
          icone={IconeArquivar}
          titulo="Nenhum exercício arquivado"
          texto="Exercícios arquivados somem da busca e aparecem aqui."
        />
      ) : (
        <ListaDeExercicios exercicios={arquivados} todos={exercicios} />
      )}
    </Pagina>
  )
}
