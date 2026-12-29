import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { useTelaLarga } from '../ui/useTelaLarga'

/** "/fichas/abc" para o programa e tudo que abre dentro dele no painel do PC; `null` fora dele. */
function programaNoPainel(caminho: string): string | null {
  return caminho.match(/^\/fichas\/[^/]+(?=\/dia\/|$)/)?.[0] ?? null
}

/**
 * Toda tela aberta começa no topo; sem isto, ela herda a rolagem da anterior. Ficam como estão:
 * - o voltar (POP), em que o navegador devolve a posição;
 * - filtros, busca e semana, que só trocam os parâmetros do endereço (`replace`);
 * - no PC, a estrutura do programa enquanto o dia abre no painel ao lado (ADR-0055).
 */
export function useRolagemNoTopo() {
  const { pathname, key } = useLocation()
  const tipo = useNavigationType()
  const largo = useTelaLarga()
  const anterior = useRef({ pathname, key })

  useLayoutEffect(() => {
    const antes = anterior.current
    if (antes.key === key) return
    anterior.current = { pathname, key }
    if (tipo === 'POP') return
    if (tipo === 'REPLACE' && antes.pathname === pathname) return
    const programa = programaNoPainel(pathname)
    if (largo && programa !== null && programa === programaNoPainel(antes.pathname)) return
    window.scrollTo(0, 0)
  }, [pathname, key, tipo, largo])
}
