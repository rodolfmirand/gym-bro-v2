// Pasta com o id do exercício na biblioteca (sem o prefixo) e as imagens 1.webp a 3.webp (ADR-0073).
const arquivos = import.meta.glob<string>('./animacoes/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** As três imagens da execução, do início ao fim; `null` se o exercício ainda não tem as três. */
export function imagensExecucao(exercicioId: string): string[] | null {
  const pasta = exercicioId.replace(/^bib:/, '')
  const imagens = [1, 2, 3].flatMap((n) => arquivos[`./animacoes/${pasta}/${n}.webp`] ?? [])
  return imagens.length === 3 ? imagens : null
}
