import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { sessaoEmAndamento, useSessaoEmAndamento } from '../dados/sessoes'
import { AvisoAtualizacao } from '../pwa/AvisoAtualizacao'
import { useTelaAcesa } from '../pwa/useTelaAcesa'
import { IconeOffline } from '../ui/icones'
import { useOnline } from '../ui/useOnline'
import { BarraDescanso } from './BarraDescanso'
import { EspacoVoltar } from './espacoVoltar'
import { IndicadorSync } from './IndicadorSync'
import { NavInferior } from './NavInferior'

/** A retomada da sessão só acontece uma vez, na abertura do app (o StrictMode roda o efeito duas vezes). */
let aberturaVerificada = false

/** Casca do app: mobile-only, centralizada em telas largas (ADR-0002). */
export function LayoutApp() {
  const online = useOnline()
  const [espacoVoltar, setEspacoVoltar] = useState<HTMLDivElement | null>(null)
  const navegar = useNavigate()
  const { pathname } = useLocation()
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
    <div className="mx-auto flex min-h-full max-w-lg flex-col">
      {/* Voltar da página à esquerda; logo à direita, sem o nome do app (ADR-0034), com o estado do sync ao lado. */}
      <header className="sticky top-0 z-10 flex items-center gap-2.5 bg-fundo/95 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 backdrop-blur">
        {/* -ml-3: a seta do voltar (sem fundo) alinha com a margem do conteúdo. */}
        <div ref={setEspacoVoltar} className="-ml-3 flex min-h-12 flex-1 items-center" />
        {/* Offline, o aviso já diz tudo; online, o estado do sync (só com chave, ADR-0050). */}
        {online ? (
          <IndicadorSync />
        ) : (
          <span className="flex items-center gap-1.5 rounded-full bg-superficie px-3 py-1 text-xs text-texto-2">
            <IconeOffline aria-hidden width={16} height={16} />
            Offline
          </span>
        )}
        <img src="/logo-ouro.svg" alt="GymBro" width={32} height={32} className="rounded-lg" />
      </header>

      {/* pb-10: espaço para o círculo da aba Treinar, que sobe acima da barra (ADR-0021). */}
      <main className="flex-1 px-4 pb-10">
        <EspacoVoltar value={espacoVoltar}>
          <Outlet />
        </EspacoVoltar>
      </main>

      <div className="sticky bottom-0 z-10">
        <div className="flex flex-col gap-2 px-4 pb-2 empty:hidden">
          <AvisoAtualizacao />
          <BarraDescanso />
        </div>
        <NavInferior />
      </div>
    </div>
  )
}
