import { useLayoutEffect, useRef } from 'react'
import { useLocation, useOutlet } from 'react-router'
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
  const { key } = useLocation()
  const painel = useRef<HTMLElement>(null)

  // O painel rola por dentro: cada dia, busca ou exercício começa no topo.
  useLayoutEffect(() => {
    painel.current?.scrollTo(0, 0)
  }, [key])

  if (!largo) return filho ?? <DetalhePrograma />
  return (
    <div className="flex items-start gap-6">
      <div className="min-w-0 flex-1">
        <DetalhePrograma />
      </div>
      {filho && (
        <aside
          ref={painel}
          aria-label="Painel de edição"
          className="sticky top-20 max-h-[calc(100dvh-6rem)] w-[28rem] shrink-0 overflow-y-auto border-l border-borda/60 py-1 pr-4 pl-6"
        >
          <NoPainel value>{filho}</NoPainel>
        </aside>
      )}
    </div>
  )
}
