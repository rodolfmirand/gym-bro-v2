import type { ComponentType, SVGProps } from 'react'
import { NavLink } from 'react-router'
import { cx } from '../ui/cx'
import {
  IconeAjustes,
  IconeAjustesAtivo,
  IconeFichas,
  IconeFichasAtivo,
  IconeHistorico,
  IconeHistoricoAtivo,
  IconeProgresso,
  IconeProgressoAtivo,
  IconeTreinar,
  IconeTreinarAtivo,
} from '../ui/icones'

type Icone = ComponentType<SVGProps<SVGSVGElement>>

const itens: Array<{ para: string; rotulo: string; icone: Icone; iconeAtivo: Icone }> = [
  { para: '/', rotulo: 'Treinar', icone: IconeTreinar, iconeAtivo: IconeTreinarAtivo },
  { para: '/fichas', rotulo: 'Fichas', icone: IconeFichas, iconeAtivo: IconeFichasAtivo },
  { para: '/historico', rotulo: 'Histórico', icone: IconeHistorico, iconeAtivo: IconeHistoricoAtivo },
  { para: '/progresso', rotulo: 'Progresso', icone: IconeProgresso, iconeAtivo: IconeProgressoAtivo },
  { para: '/ajustes', rotulo: 'Ajustes', icone: IconeAjustes, iconeAtivo: IconeAjustesAtivo },
]

/** Navegação inferior: ícone bold quando inativo, fill + ouro quando ativo (ADR-0016). */
export function NavInferior() {
  return (
    <nav
      aria-label="Principal"
      className="border-t border-borda bg-fundo/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="grid grid-cols-5">
        {itens.map(({ para, rotulo, icone: Icone, iconeAtivo: IconeAtivo }) => (
          <li key={para}>
            <NavLink
              to={para}
              end={para === '/'}
              className={({ isActive }) =>
                cx(
                  'flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium',
                  isActive ? 'text-ouro' : 'text-texto-2',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cx(
                      'flex h-8 w-14 items-center justify-center rounded-full transition-colors',
                      isActive && 'bg-ouro/15',
                    )}
                  >
                    {isActive ? (
                      <IconeAtivo aria-hidden width={24} height={24} />
                    ) : (
                      <Icone aria-hidden width={24} height={24} />
                    )}
                  </span>
                  {rotulo}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
