import { useSessaoEmAndamento } from '../dados/sessoes'
import type { ComponentType, SVGProps } from 'react'
import { NavLink, useLocation } from 'react-router'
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

type Item = {
  para: string
  rotulo: string
  icone: Icone
  iconeAtivo: Icone
  destaque?: boolean
  /** Outras rotas em que a aba também fica ativa. */
  tambem?: string[]
}

/** Treinar fica no centro, em destaque (ADR-0021). A barra lateral do PC usa os mesmos itens (ADR-0055). */
export const itensNavegacao: Item[] = [
  {
    para: '/fichas',
    rotulo: 'Fichas',
    icone: IconeFichas,
    iconeAtivo: IconeFichasAtivo,
    // A biblioteca de exercícios fica dentro de Fichas (ADR-0025).
    tambem: ['/exercicios'],
  },
  {
    para: '/historico',
    rotulo: 'Histórico',
    icone: IconeHistorico,
    iconeAtivo: IconeHistoricoAtivo,
  },
  {
    para: '/',
    rotulo: 'Treinar',
    icone: IconeTreinar,
    iconeAtivo: IconeTreinarAtivo,
    destaque: true,
    // A tela da sessão de treino (ADR-0037).
    tambem: ['/treino'],
  },
  {
    para: '/progresso',
    rotulo: 'Progresso',
    icone: IconeProgresso,
    iconeAtivo: IconeProgressoAtivo,
  },
  { para: '/ajustes', rotulo: 'Ajustes', icone: IconeAjustes, iconeAtivo: IconeAjustesAtivo },
]

/**
 * Navegação inferior só com ícones (ADR-0022): bold quando inativo, fill + ouro quando ativo (ADR-0016).
 * A aba em destaque é um círculo ouro que sobe acima da barra (ADR-0021).
 */
export function NavInferior() {
  const { pathname } = useLocation()
  const emAndamento = useSessaoEmAndamento()
  const ativaPorOutraRota = (tambem?: string[]) =>
    tambem?.some((r) => pathname === r || pathname.startsWith(`${r}/`)) ?? false

  return (
    <nav
      aria-label="Principal"
      className="border-t border-borda bg-fundo/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {itensNavegacao.map(
          ({ para, rotulo, icone: Icone, iconeAtivo: IconeAtivo, destaque, tambem }) => (
            <li key={para}>
              <NavLink
                to={para}
                end={para === '/'}
                // Sem texto visível (ADR-0022): o nome fica para leitores de tela.
                aria-label={destaque && emAndamento ? `${rotulo}, treino em andamento` : rotulo}
                className={({ isActive }) =>
                  cx(
                    'flex min-h-14 items-center justify-center',
                    isActive || ativaPorOutraRota(tambem) ? 'text-ouro' : 'text-texto-2',
                  )
                }
              >
                {({ isActive: ativaNaRota }) => {
                  const isActive = ativaNaRota || ativaPorOutraRota(tambem)
                  return destaque ? (
                    <span className="relative -mt-6 flex size-14 items-center justify-center rounded-full bg-ouro text-fundo shadow-lg shadow-black/40 ring-4 ring-fundo transition-colors active:bg-ouro-pressionado">
                      {isActive ? (
                        <IconeAtivo aria-hidden width={28} height={28} />
                      ) : (
                        <Icone aria-hidden width={28} height={28} />
                      )}
                      {/* Ponto de treino em andamento (ADR-0037). */}
                      {emAndamento && (
                        <span
                          aria-hidden
                          className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full bg-ouro ring-3 ring-fundo"
                        />
                      )}
                    </span>
                  ) : (
                    <span
                      className={cx(
                        'flex h-10 w-14 items-center justify-center rounded-full transition-colors',
                        isActive && 'bg-ouro/15',
                      )}
                    >
                      {isActive ? (
                        <IconeAtivo aria-hidden width={26} height={26} />
                      ) : (
                        <Icone aria-hidden width={26} height={26} />
                      )}
                    </span>
                  )
                }}
              </NavLink>
            </li>
          ),
        )}
      </ul>
    </nav>
  )
}
