import { Link } from 'react-router'
import { apresentar } from '../sync/apresentacao'
import { useStatusSync } from '../sync/sincronizar'
import { cx } from '../ui/cx'

/**
 * Estado do sync no cabeçalho (S5.3, ADR-0050): um ícone discreto, só quando há chave. Tocar leva a Ajustes, onde
 * fica o texto completo e o botão "Sincronizar agora".
 */
export function IndicadorSync() {
  const a = apresentar(useStatusSync())
  if (!a) return null
  const Icone = a.icone
  return (
    <Link
      to="/ajustes"
      aria-label={`Sincronização: ${a.texto}`}
      title={a.texto}
      className={cx(
        'flex size-11 items-center justify-center rounded-full active:bg-superficie',
        a.alerta ? 'text-alerta' : 'text-texto-2',
      )}
    >
      <Icone
        aria-hidden
        width={22}
        height={22}
        className={cx(a.girando && 'motion-safe:animate-spin')}
      />
    </Link>
  )
}
