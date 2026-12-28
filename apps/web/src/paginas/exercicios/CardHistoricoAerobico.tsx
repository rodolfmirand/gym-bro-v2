import type { ModalidadeAerobica } from '@gymbro/shared'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { detalhesAerobico, textoAerobico, useHistoricoAerobico } from '../../dados/aerobico'
import { Botao } from '../../ui/componentes/Botao'
import { Card } from '../../ui/componentes/Card'
import { IconeAvancar } from '../../ui/icones'
import { dataCurta } from '../Historico'

const POR_PAGINA = 10

/** Histórico de um aeróbico no detalhe da biblioteca (ADR-0068); tocar abre o treino. */
export function CardHistoricoAerobico({
  exercicioId,
  modalidade,
}: {
  exercicioId: string
  modalidade: ModalidadeAerobica
}) {
  const navegar = useNavigate()
  const registros = useHistoricoAerobico(exercicioId)
  const [limite, setLimite] = useState(POR_PAGINA)
  if (!registros) return null
  if (registros.length === 0)
    return (
      <Card titulo="Histórico">
        <p className="text-texto-2">Aparece aqui depois do primeiro registro.</p>
      </Card>
    )

  return (
    <Card titulo="Histórico">
      <ol className="-mx-4 divide-y divide-borda border-t border-borda">
        {registros.slice(0, limite).map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => navegar(`/historico/${a.sessaoId}`)}
              className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left active:bg-superficie-alta"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-texto-2">{dataCurta(a.concluidaEm)}</span>
                <span className="numeros block">{textoAerobico(modalidade, a)}</span>
                {detalhesAerobico(a) && (
                  <span className="numeros block text-sm text-texto-2">{detalhesAerobico(a)}</span>
                )}
              </span>
              <IconeAvancar aria-hidden width={18} height={18} className="shrink-0 text-texto-2" />
            </button>
          </li>
        ))}
      </ol>
      {registros.length > limite ? (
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
