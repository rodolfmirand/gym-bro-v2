import { Outlet } from 'react-router'
import { AvisoAtualizacao } from '../pwa/AvisoAtualizacao'
import { IconeOffline } from '../ui/icones'
import { useOnline } from '../ui/useOnline'
import { NavInferior } from './NavInferior'

/** Casca do app: mobile-only, centralizada em telas largas (ADR-0002). */
export function LayoutApp() {
  const online = useOnline()

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-2.5 bg-fundo/95 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur">
        <img src="/logo-ouro.svg" alt="" width={32} height={32} className="rounded-lg" />
        <span className="text-lg font-bold tracking-tight">GymBro</span>
        {!online && (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-superficie px-3 py-1 text-xs text-texto-2">
            <IconeOffline aria-hidden width={16} height={16} />
            Offline
          </span>
        )}
      </header>

      {/* pb-10: espaço para o círculo da aba Treinar, que sobe acima da barra (ADR-0021). */}
      <main className="flex-1 px-4 pb-10">
        <Outlet />
      </main>

      <div className="sticky bottom-0 z-10">
        <div className="px-4 pb-2 empty:hidden">
          <AvisoAtualizacao />
        </div>
        <NavInferior />
      </div>
    </div>
  )
}
