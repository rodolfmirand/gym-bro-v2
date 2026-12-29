import { cx } from '../../ui/cx'
import type { TipoExercicio } from './busca'

const abas: { tipo: TipoExercicio; rotulo: string }[] = [
  { tipo: 'musculacao', rotulo: 'Musculação' },
  { tipo: 'aerobico', rotulo: 'Aeróbico' },
]

/** Abas abaixo da busca: musculação ou aeróbico (ADR-0068). */
export function AbasTipo({
  tipo,
  onMudar,
}: {
  tipo: TipoExercicio
  onMudar: (tipo: TipoExercicio) => void
}) {
  return (
    <div
      role="group"
      aria-label="Tipo de exercício"
      className="grid grid-cols-2 gap-1 rounded-xl bg-superficie p-1"
    >
      {abas.map((a) => (
        <button
          key={a.tipo}
          type="button"
          aria-pressed={tipo === a.tipo}
          onClick={() => onMudar(a.tipo)}
          className={cx(
            'flex min-h-11 items-center justify-center rounded-lg text-sm font-semibold transition-colors',
            tipo === a.tipo
              ? 'bg-ouro text-fundo active:bg-ouro-pressionado'
              : 'text-texto-2 active:bg-superficie-alta',
          )}
        >
          {a.rotulo}
        </button>
      ))}
    </div>
  )
}
