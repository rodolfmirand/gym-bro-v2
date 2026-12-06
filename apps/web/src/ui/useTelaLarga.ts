import { useSyncExternalStore } from 'react'

/** Largura a partir da qual o app usa o layout de PC (ADR-0055); igual ao `lg:` do Tailwind. */
const CONSULTA = '(min-width: 1024px)'

function assinar(avisar: () => void) {
  const lista = window.matchMedia(CONSULTA)
  lista.addEventListener('change', avisar)
  return () => lista.removeEventListener('change', avisar)
}

/** `true` na tela de PC. Para o que só muda de aparência, prefira as classes `lg:` do Tailwind. */
export function useTelaLarga(): boolean {
  return useSyncExternalStore(
    assinar,
    () => window.matchMedia(CONSULTA).matches,
    () => false,
  )
}
