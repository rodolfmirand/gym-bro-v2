import { formatarCronometro } from '../../dados/execucao'
import { cx } from '../../ui/cx'
import { IconeCronometro } from '../../ui/icones'
import { useAgora } from '../../ui/useAgora'

/**
 * Cronômetro do treino (S3.7, ADR-0036): agora menos o início da sessão, nunca por contagem. Continua certo com o
 * app fechado e reaberto. Só registra o tempo: sem pausa nem alertas.
 */
export function Cronometro({ inicio, className }: { inicio: number; className?: string }) {
  const agora = useAgora(true, 500)
  return (
    <span className={cx('flex items-center gap-1.5', className)}>
      <IconeCronometro aria-hidden width={18} height={18} className="shrink-0 text-texto-2" />
      <span
        role="timer"
        aria-label="Tempo de treino"
        aria-live="off"
        className="numeros font-semibold"
      >
        {formatarCronometro(agora - inicio)}
      </span>
    </span>
  )
}
