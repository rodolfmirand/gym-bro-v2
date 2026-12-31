import { imagensExecucao } from './imagensExecucao'

/**
 * Execução do exercício em três imagens, em vaivém (ADR-0073). Com "reduzir movimento" ligado, as três ficam paradas,
 * lado a lado. Sem imagens, não mostra nada.
 */
export function AnimacaoExercicio({ exercicioId, nome }: { exercicioId: string; nome: string }) {
  const imagens = imagensExecucao(exercicioId)
  if (!imagens) return null

  return (
    <div role="img" aria-label={`Execução de ${nome}`} className="animacao-exercicio">
      {imagens.map((src) => (
        <img key={src} src={src} alt="" width={640} height={640} draggable={false} />
      ))}
    </div>
  )
}
