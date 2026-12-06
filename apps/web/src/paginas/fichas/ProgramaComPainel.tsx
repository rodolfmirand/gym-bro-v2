import { useOutlet } from 'react-router'
import { NoPainel } from '../../layout/espacoVoltar'
import { useTelaLarga } from '../../ui/useTelaLarga'
import { DetalhePrograma } from './DetalhePrograma'

/**
 * Rota do programa. No celular, mostra a estrutura ou, numa rota filha, o dia, a busca ou a prescrição, cada um na
 * sua tela. No PC (ADR-0055), a estrutura fica sempre à vista e a rota filha abre no painel à direita.
 */
export function ProgramaComPainel() {
  const largo = useTelaLarga()
  const filho = useOutlet()

  if (!largo) return filho ?? <DetalhePrograma />
  return (
    <div className="flex items-start gap-6">
      <div className="min-w-0 flex-1">
        <DetalhePrograma />
      </div>
      {filho && (
        <aside
          aria-label="Painel de edição"
          className="sticky top-20 max-h-[calc(100dvh-6rem)] w-[28rem] shrink-0 overflow-y-auto rounded-2xl border border-borda p-4"
        >
          <NoPainel value>{filho}</NoPainel>
        </aside>
      )}
    </div>
  )
}
