import type { ReactNode } from 'react'
import { cx } from '../cx'
import { IconeAvancar } from '../icones'

/**
 * Listas sem caixa por item (ADR-0056): as linhas ficam no fundo, separadas por um filete. O `-mx-4` leva o toque
 * até a borda da tela; as linhas devolvem o recuo com `px-4`.
 */
export const classeLista = '-mx-4 flex flex-col divide-y divide-borda/60'

/** Linha tocável de uma lista; use em `<Link>` ou `<button>`. */
export const classeLinha =
  'flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors active:bg-superficie lg:rounded-xl lg:hover:bg-superficie/60'

/** Seta discreta no fim da linha. */
export function Seta() {
  return <IconeAvancar aria-hidden width={16} height={16} className="shrink-0 text-texto-2/60" />
}

/** Título de seção: pequeno, maiúsculo e espaçado (ADR-0056). */
export function TituloSecao({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-xs font-semibold tracking-wider text-texto-2 uppercase">
      {children}
    </h2>
  )
}

/** Selo só com texto (ADR-0056): ouro para estados bons ou de destaque, neutro para o resto. */
export function Selo({ tom = 'ouro', children }: { tom?: 'ouro' | 'neutro'; children: ReactNode }) {
  return (
    <span
      className={cx(
        'shrink-0 text-[0.6875rem] font-semibold tracking-wider uppercase',
        tom === 'ouro' ? 'text-ouro' : 'text-texto-2',
      )}
    >
      {children}
    </span>
  )
}
