import { NavLink, useLocation } from 'react-router'
import { useSessaoEmAndamento } from '../dados/sessoes'
import { cx } from '../ui/cx'
import { itensNavegacao } from './NavInferior'

/**
 * Navegação do PC (ADR-0055): barra lateral com o logo e as cinco abas, com nome. Só aparece a partir de 1024 px;
 * abaixo disso vale a navegação inferior (ADR-0022).
 */
export function NavLateral() {
  const { pathname } = useLocation()
  const emAndamento = useSessaoEmAndamento()
  const ativaPorOutraRota = (tambem?: string[]) =>
    tambem?.some((r) => pathname === r || pathname.startsWith(`${r}/`)) ?? false

  return (
    <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-6 border-r border-borda px-3 py-5 lg:flex">
      <img
        src="/logo-ouro.svg"
        alt="Gymceratops"
        width={40}
        height={40}
        className="ml-3 rounded-lg"
      />
      <nav aria-label="Principal">
        <ul className="flex flex-col gap-1">
          {itensNavegacao.map(({ para, rotulo, icone: Icone, iconeAtivo: IconeAtivo, tambem }) => (
            <li key={para}>
              <NavLink
                to={para}
                end={para === '/'}
                className={({ isActive }) =>
                  cx(
                    'flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium transition-colors',
                    isActive || ativaPorOutraRota(tambem)
                      ? 'bg-ouro/15 text-ouro'
                      : 'text-texto-2 hover:bg-superficie hover:text-texto',
                  )
                }
              >
                {({ isActive: ativaNaRota }) => {
                  const ativa = ativaNaRota || ativaPorOutraRota(tambem)
                  return (
                    <>
                      {ativa ? (
                        <IconeAtivo aria-hidden width={22} height={22} />
                      ) : (
                        <Icone aria-hidden width={22} height={22} />
                      )}
                      <span className="flex-1">{rotulo}</span>
                      {para === '/' && emAndamento && (
                        <span className="text-xs font-semibold text-ouro">em andamento</span>
                      )}
                    </>
                  )
                }}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
