import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { sessaoEmAndamento, useSessaoEmAndamento } from '../dados/sessoes'
import { AvisoAtualizacao } from '../pwa/AvisoAtualizacao'
import { useTelaAcesa } from '../pwa/useTelaAcesa'
import { IconeOffline } from '../ui/icones'
import { useOnline } from '../ui/useOnline'
import { BarraDescanso } from './BarraDescanso'
import { EspacoVoltar } from './espacoVoltar'
import { NavInferior } from './NavInferior'
import { NavLateral } from './NavLateral'
import { useRolagemNoTopo } from './useRolagemNoTopo'

/** A retomada da sessão só acontece uma vez, na abertura do app (o StrictMode roda o efeito duas vezes). */
let aberturaVerificada = false

/** Casca do app: celular primeiro (ADR-0002); a partir de 1024 px, barra lateral e conteúdo largo (ADR-0055). */
export function LayoutApp() {
  const online = useOnline()
  const [espacoVoltar, setEspacoVoltar] = useState<HTMLDivElement | null>(null)
  const navegar = useNavigate()
  const { pathname } = useLocation()
  useRolagemNoTopo()
  // Tela acesa durante o treino (ADR-0008, ADR-0040).
  useTelaAcesa(Boolean(useSessaoEmAndamento()))

  // Ao abrir o app (o PWA sempre abre em "/") com um treino em andamento, vai direto para ele (ADR-0037).
  useEffect(() => {
    if (aberturaVerificada) return
    aberturaVerificada = true
    if (pathname !== '/') return
    void sessaoEmAndamento().then((sessao) => {
      if (sessao) navegar(`/treino/${sessao.id}`)
    })
  }, [pathname, navegar])

  return (
    <div className="mx-auto flex min-h-full max-w-lg lg:max-w-none">
      <NavLateral />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Voltar da página à esquerda, logo no centro e aviso "Offline" à direita (ADR-0034, ADR-0051). As colunas
          das pontas têm a mesma largura, então o logo fica no centro exato da tela. */}
        <header className="sticky top-0 z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 bg-fundo/95 px-4 lg:px-8 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 backdrop-blur">
          {/* -ml-3: a seta do voltar (sem fundo) alinha com a margem do conteúdo. */}
          <div ref={setEspacoVoltar} className="-ml-3 flex min-h-12 items-center" />
          {/* No PC o logo fica na barra lateral; o espaço do centro continua, para o voltar e o Offline. */}
          <img
            src="/logo-ouro.svg"
            alt="Gymceratops"
            width={32}
            height={32}
            className="rounded-lg lg:invisible"
          />
          <div className="flex justify-end">
            {!online && (
              <span className="flex items-center gap-1.5 rounded-full bg-superficie px-3 py-1 text-xs text-texto-2">
                <IconeOffline aria-hidden width={16} height={16} />
                Offline
              </span>
            )}
          </div>
        </header>

        {/* pb-10: espaço para o círculo da aba Treinar, que sobe acima da barra (ADR-0021). */}
        <main className="flex-1 px-4 pb-10 lg:px-8 lg:pb-8">
          <EspacoVoltar value={espacoVoltar}>
            <Outlet />
          </EspacoVoltar>
        </main>

        <div className="sticky bottom-0 z-10">
          {/* No PC, os avisos flutuam no canto inferior direito. */}
          <div className="flex flex-col gap-2 px-4 pb-2 empty:hidden lg:fixed lg:right-6 lg:bottom-6 lg:w-96 lg:px-0 lg:pb-0">
            <AvisoAtualizacao />
            <BarraDescanso />
          </div>
          <NavInferior />
        </div>
      </div>
    </div>
  )
}
