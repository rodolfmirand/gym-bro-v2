import type { GrupoMuscular } from '@gymbro/shared'
import { useId } from 'react'
import { costas, frente, type NomeRegiao, type Regiao } from './silhueta'

type Config = {
  vista: Regiao[]
  acesas: NomeRegiao[]
  /** Acende só a parte de fora das regiões (deltoide lateral: a lateral do ombro). */
  soLadoDeFora?: boolean
  /** Recorta só um lado do corpo: braço e ombro ficam grandes em vez de cortados nas bordas. */
  umLado?: boolean
}

/** Qual vista do corpo e quais regiões acendem para cada grupo muscular (ADR-0026). */
const configuracao: Record<GrupoMuscular, Config> = {
  peito: { vista: frente, acesas: ['peito'] },
  costas: { vista: costas, acesas: ['costas'] },
  trapezio: { vista: costas, acesas: ['trapezio'] },
  deltoide_anterior: { umLado: true, vista: frente, acesas: ['deltoide_anterior'] },
  deltoide_lateral: {
    vista: frente,
    acesas: ['deltoide_anterior'],
    soLadoDeFora: true,
    umLado: true,
  },
  deltoide_posterior: { umLado: true, vista: costas, acesas: ['deltoide_posterior'] },
  biceps: { umLado: true, vista: frente, acesas: ['biceps'] },
  triceps: { umLado: true, vista: costas, acesas: ['triceps'] },
  antebracos: { umLado: true, vista: frente, acesas: ['antebracos'] },
  abdomen: { vista: frente, acesas: ['abdomen', 'obliquos'] },
  lombar: { vista: costas, acesas: ['lombar'] },
  gluteos: { vista: costas, acesas: ['gluteos'] },
  quadriceps: { vista: frente, acesas: ['quadriceps'] },
  posteriores_coxa: { vista: costas, acesas: ['posteriores_coxa'] },
  adutores: { vista: frente, acesas: ['adutores'] },
  panturrilhas: { vista: costas, acesas: ['panturrilhas'] },
}

/** Lado do quadrado do recorte, em unidades da silhueta (100 × 200). */
const LADO = 56
const LADO_UM_LADO = 40

const numerosDe = (poligono: string) => poligono.split(' ').map(Number)
const media = (ns: number[]) => ns.reduce((a, b) => a + b, 0) / ns.length

/** Recorte quadrado centrado nas regiões acesas, sem sair da silhueta. */
function recorte(regioes: Regiao[], umLado?: boolean): string {
  let poligonos = regioes.flatMap((r) => r.poligonos)
  // Lado esquerdo da imagem: polígonos com x médio abaixo do meio da silhueta.
  if (umLado)
    poligonos = poligonos.filter((p) => media(numerosDe(p).filter((_, i) => i % 2 === 0)) < 50)
  // Os polígonos são "x y x y ...": posições pares são x, ímpares são y.
  const numeros = poligonos.flatMap(numerosDe)
  const xs = numeros.filter((_, i) => i % 2 === 0)
  const ys = numeros.filter((_, i) => i % 2 === 1)
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  // Um lado só: recorte menor (mais zoom) e centrado no braço, mesmo que sobre fundo vazio na borda.
  const lado = umLado ? LADO_UM_LADO : LADO
  const x = umLado ? cx - lado / 2 : Math.min(Math.max(cx - lado / 2, 0), 100 - lado)
  const y = Math.min(Math.max(cy - lado / 2, 0), 200 - lado)
  return `${x} ${y} ${lado} ${lado}`
}

const recortes = Object.fromEntries(
  Object.entries(configuracao).map(([grupo, c]) => [
    grupo,
    recorte(
      c.vista.filter((r) => c.acesas.includes(r.regiao)),
      c.umLado,
    ),
  ]),
) as Record<GrupoMuscular, string>

type Props = {
  grupo: GrupoMuscular
  tamanho?: number
  className?: string
}

/** Ícone do grupo muscular: recorte da silhueta com o grupo aceso em ouro (ADR-0026). Decorativo. */
export function IconeMusculo({ grupo, tamanho = 48, className }: Props) {
  const idRecorte = useId()
  const { vista, acesas, soLadoDeFora } = configuracao[grupo]

  return (
    <svg
      aria-hidden
      width={tamanho}
      height={tamanho}
      viewBox={recortes[grupo]}
      className={className}
    >
      {soLadoDeFora && (
        <clipPath id={idRecorte}>
          <rect x="0" y="0" width="24.5" height="200" />
          <rect x="75.5" y="0" width="24.5" height="200" />
        </clipPath>
      )}
      {vista.map(({ regiao, poligonos }) => {
        const acesa = acesas.includes(regiao)
        return poligonos.map((p, i) => (
          <g key={`${regiao}-${i}`}>
            <polygon points={p} className="fill-borda" />
            {acesa && (
              <polygon
                points={p}
                className="fill-ouro"
                clipPath={soLadoDeFora ? `url(#${idRecorte})` : undefined}
              />
            )}
          </g>
        ))
      })}
    </svg>
  )
}
