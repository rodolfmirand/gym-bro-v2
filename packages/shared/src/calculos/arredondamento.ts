// Arredondamento de uma carga calculada (sugestão, % do 1RM) para uma carga que dá para montar (ADR-0044).
import { montarCarga, type TabelaAnilhas } from './anilhas'

const centesimos = (kg: number) => Math.round(kg * 100)

export type OpcoesArredondamento = {
  /** Barra no modo total: arredonda pela calculadora de anilhas (ADR-0041). `null` nos outros casos. */
  barra: { pesoKg: number; tabela: TabelaAnilhas } | null
  /** Incremento do equipamento (ADR-0031), usado quando não é barra. */
  incrementoKg: number
}

/**
 * A carga montável mais próxima de `cargaKg`; no empate, a de baixo. Na barra, nunca abaixo da barra (e, acima do
 * que as anilhas montam, a maior possível); nos outros, o múltiplo mais próximo do incremento, nunca abaixo de 0.
 */
export function arredondarCarga(
  cargaKg: number,
  { barra, incrementoKg }: OpcoesArredondamento,
): number {
  if (barra) {
    const m = montarCarga(cargaKg, barra.pesoKg, barra.tabela)
    if (m.exata) return Math.max(cargaKg, barra.pesoKg)
    if (m.abaixo === null) return m.acima ?? barra.pesoKg
    if (m.acima === null) return m.abaixo
    return m.acima - cargaKg < cargaKg - m.abaixo ? m.acima : m.abaixo
  }
  const passo = centesimos(incrementoKg)
  if (passo <= 0) return Math.max(0, cargaKg)
  // Em centésimos, para 0,1 + 0,2 não virar 0,30000000000000004. Empate (x,5): `ceil(x − 0,5)` fica com o de baixo.
  const multiplos = Math.ceil(centesimos(cargaKg) / passo - 0.5)
  return Math.max(0, (multiplos * passo) / 100)
}
