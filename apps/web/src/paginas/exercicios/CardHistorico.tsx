import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useHistoricoDoExercicio } from '../../dados/historico'
import { Botao } from '../../ui/componentes/Botao'
import { Card } from '../../ui/componentes/Card'
import { IconeAvancar, IconeRecordeAtivo } from '../../ui/icones'
import { dataCurta } from '../Historico'

/** Sessões por página do histórico do exercício. */
const POR_PAGINA = 10

/**
 * Histórico do exercício (S4.4, ADR-0047), no detalhe da biblioteca: as sessões em que ele foi feito, da mais
 * recente para a mais antiga, com as séries de trabalho e um troféu nas que bateram recorde. Tocar abre o treino.
 * Sem registro, não aparece (o card de recordes já explica).
 */
export function CardHistorico({ exercicioId }: { exercicioId: string }) {
  const navegar = useNavigate()
  const sessoes = useHistoricoDoExercicio(exercicioId)
  const [limite, setLimite] = useState(POR_PAGINA)
  if (!sessoes || sessoes.length === 0) return null

  return (
    <Card titulo="Histórico">
      <ol className="-mx-4 divide-y divide-borda border-t border-borda">
        {sessoes.slice(0, limite).map((s) => (
          <li key={s.sessaoId}>
            <button
              type="button"
              onClick={() => navegar(`/historico/${s.sessaoId}`)}
              className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left active:bg-superficie-alta"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-texto-2">{dataCurta(s.data)}</span>
                <span className="numeros block">{s.texto ?? 'Só aquecimento'}</span>
              </span>
              {s.recorde && (
                <IconeRecordeAtivo
                  role="img"
                  aria-label="Com recorde"
                  width={16}
                  height={16}
                  className="shrink-0 text-ouro"
                />
              )}
              <IconeAvancar aria-hidden width={18} height={18} className="shrink-0 text-texto-2" />
            </button>
          </li>
        ))}
      </ol>
      {sessoes.length > limite ? (
        <Botao
          variante="fantasma"
          larguraTotal
          className="mt-2 -mb-2"
          onClick={() => setLimite((l) => l + POR_PAGINA)}
        >
          Ver mais
        </Botao>
      ) : (
        <div className="-mb-4" />
      )}
    </Card>
  )
}
