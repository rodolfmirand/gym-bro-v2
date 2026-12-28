import type { MudancaFicha } from '@gymbro/shared'
import { useState } from 'react'
import { chaveMudanca, type MudancasDoTreino } from '../../dados/atualizarFicha'
import { Botao } from '../../ui/componentes/Botao'
import { Chip } from '../../ui/componentes/Chip'
import { IconeNaoSelecionado, IconeSelecionado } from '../../ui/icones'

/** O que ficou por fazer vem desmarcado: pode ter faltado tempo (ADR-0065). */
const marcadaDeInicio = (m: MudancaFicha) => m.tipo !== 'sai' || m.removido

/** Pergunta, depois de finalizar, quais mudanças do treino vão para a ficha (ADR-0065). */
export function AtualizarFicha({
  dados: { nomeDia, ordemSemana, totalSemanas, mudancas, nomes },
  onAtualizar,
  onManter,
}: {
  dados: MudancasDoTreino
  onAtualizar: (escolhidas: Set<string>, todasSemanas: boolean) => void
  onManter: () => void
}) {
  const [marcadas, setMarcadas] = useState(
    () => new Set(mudancas.filter(marcadaDeInicio).map(chaveMudanca)),
  )
  const [todasSemanas, setTodasSemanas] = useState(true)
  const nome = (id: string) => nomes.get(id) ?? 'Exercício removido'

  function textos(m: MudancaFicha): { titulo: string; descricao: string } {
    if (m.tipo === 'troca') return { titulo: nome(m.para), descricao: `No lugar de ${nome(m.de)}` }
    if (m.tipo === 'entra') return { titulo: nome(m.exercicioId), descricao: 'Entra na ficha' }
    return {
      titulo: nome(m.exercicioId),
      descricao: m.removido ? 'Removido do treino: sai da ficha' : 'Não foi feito: sai da ficha',
    }
  }

  return (
    <>
      <p className="text-texto-2">
        O treino foi salvo. Ele ficou diferente do plano de {nomeDia}: marque o que deve mudar na
        ficha.
      </p>
      <ul className="-mx-4 flex flex-col">
        {mudancas.map((m) => {
          const chave = chaveMudanca(m)
          const marcada = marcadas.has(chave)
          const { titulo, descricao } = textos(m)
          const Icone = marcada ? IconeSelecionado : IconeNaoSelecionado
          return (
            <li key={chave}>
              <button
                type="button"
                role="checkbox"
                aria-checked={marcada}
                onClick={() =>
                  setMarcadas((atual) => {
                    const novo = new Set(atual)
                    if (marcada) novo.delete(chave)
                    else novo.add(chave)
                    return novo
                  })
                }
                className="flex min-h-14 w-full items-center gap-4 px-4 py-2 text-left active:bg-superficie-alta"
              >
                <Icone
                  aria-hidden
                  width={24}
                  height={24}
                  className={marcada ? 'shrink-0 text-ouro' : 'shrink-0 text-texto-2'}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{titulo}</span>
                  <span className="block text-sm text-texto-2">{descricao}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {totalSemanas > 1 && (
        <fieldset>
          <legend className="mb-2 font-semibold">Aplicar em</legend>
          <div className="grid grid-cols-2 gap-2">
            <Chip
              ativo={todasSemanas}
              onClick={() => setTodasSemanas(true)}
              className="justify-center px-2"
            >
              Todas as semanas
            </Chip>
            <Chip
              ativo={!todasSemanas}
              onClick={() => setTodasSemanas(false)}
              className="justify-center px-2"
            >
              Só a semana {ordemSemana + 1}
            </Chip>
          </div>
        </fieldset>
      )}
      <div className="flex flex-col gap-2">
        <Botao
          larguraTotal
          disabled={marcadas.size === 0}
          onClick={() => onAtualizar(marcadas, totalSemanas > 1 && todasSemanas)}
        >
          Atualizar ficha
        </Botao>
        <Botao variante="fantasma" larguraTotal onClick={onManter}>
          Deixar como está
        </Botao>
      </div>
    </>
  )
}
