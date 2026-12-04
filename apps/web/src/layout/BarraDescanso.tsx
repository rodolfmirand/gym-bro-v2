import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  AJUSTE_SEGUNDOS,
  ajustarDescanso,
  dispensarConvite,
  encerrarDescanso,
  useConviteDispensado,
  useDescanso,
} from '../dados/descanso'
import { formatarTempo } from '../dados/execucao'
import { notificacaoSuportada, notificar, tocarAlarme } from '../pwa/alarme'
import { cx } from '../ui/cx'
import { IconeFechar, IconeNotificacao, IconePular, IconeTimer } from '../ui/icones'

/** Alarme atrasado mais que isto (app voltou depois do fim) não toca: a barra só mostra o tempo passado. */
const TOLERANCIA_MS = 5000

/** Agora, atualizado a cada `intervalo` ms enquanto `ativo`. */
function useAgora(ativo: boolean, intervalo = 250) {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    if (!ativo) return
    setAgora(Date.now())
    const t = setInterval(() => setAgora(Date.now()), intervalo)
    const aoVoltar = () => setAgora(Date.now())
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [ativo, intervalo])
  return agora
}

/**
 * Barra do timer de descanso (S3.4, ADR-0040), acima da navegação em todas as telas. O tempo é sempre
 * `término − agora`; no fim, vibra e bipa (app visível) ou notifica (segundo plano).
 */
export function BarraDescanso() {
  const descanso = useDescanso()
  const conviteDispensado = useConviteDispensado()
  const navegar = useNavigate()
  const agora = useAgora(Boolean(descanso))
  const [permissao, setPermissao] = useState(() =>
    notificacaoSuportada() ? Notification.permission : 'denied',
  )
  // O alarme toca uma vez por término (o mesmo descanso pode ser renderizado muitas vezes).
  const avisado = useRef<number | null>(null)

  const terminaEm = descanso?.terminaEm
  const sessaoId = descanso?.sessaoId
  useEffect(() => {
    if (terminaEm === undefined || avisado.current === terminaEm) return
    const falta = terminaEm - Date.now()
    if (falta < -TOLERANCIA_MS) {
      avisado.current = terminaEm
      return
    }
    const t = setTimeout(
      () => {
        avisado.current = terminaEm
        if (Date.now() - terminaEm > TOLERANCIA_MS) return
        if (document.visibilityState === 'visible') tocarAlarme()
        else
          void notificar(
            'Descanso acabou',
            'Bora para a próxima série!',
            sessaoId ? `/treino/${sessaoId}` : '/',
          )
      },
      Math.max(0, falta),
    )
    return () => clearTimeout(t)
  }, [terminaEm, sessaoId])

  if (!descanso) return null

  const restanteMs = descanso.terminaEm - agora
  const acabou = restanteMs <= 0
  const totalMs = Math.max(1, descanso.duracaoSegundos * 1000)
  const progresso = acabou ? 1 : 1 - restanteMs / totalMs
  const mostrarConvite = permissao === 'default' && conviteDispensado === false

  async function ativarNotificacao() {
    const resposta = await Notification.requestPermission()
    setPermissao(resposta)
    if (resposta !== 'granted') await dispensarConvite()
  }

  return (
    <section
      aria-label="Descanso"
      className={cx(
        'overflow-hidden rounded-2xl border bg-superficie shadow-lg shadow-black/60',
        acabou ? 'border-ouro' : 'border-ouro/40',
      )}
    >
      <div className="flex items-center gap-2 p-2 pl-3">
        <button
          type="button"
          onClick={() => navegar(`/treino/${descanso.sessaoId}`)}
          aria-label={acabou ? 'Descanso acabou. Abrir o treino' : 'Abrir o treino'}
          className="flex min-h-12 min-w-0 flex-1 items-center gap-2 text-left"
        >
          <IconeTimer aria-hidden width={22} height={22} className="shrink-0 text-ouro" />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-xs text-texto-2">{acabou ? 'Bora!' : 'Descanso'}</span>
            <span
              role="timer"
              aria-live="off"
              className={cx('numeros text-2xl font-bold', acabou && 'text-ouro')}
            >
              {acabou
                ? `+${formatarTempo(-restanteMs / 1000)}`
                : formatarTempo(Math.ceil(restanteMs / 1000))}
            </span>
          </span>
        </button>
        {acabou ? (
          <BotaoBarra rotulo="Fechar" onClick={() => void encerrarDescanso()}>
            <IconeFechar aria-hidden width={20} height={20} />
          </BotaoBarra>
        ) : (
          <>
            <BotaoBarra
              rotulo={`Tirar ${AJUSTE_SEGUNDOS} segundos`}
              onClick={() => void ajustarDescanso(-AJUSTE_SEGUNDOS)}
            >
              −{AJUSTE_SEGUNDOS} s
            </BotaoBarra>
            <BotaoBarra
              rotulo={`Somar ${AJUSTE_SEGUNDOS} segundos`}
              onClick={() => void ajustarDescanso(AJUSTE_SEGUNDOS)}
            >
              +{AJUSTE_SEGUNDOS} s
            </BotaoBarra>
            <BotaoBarra rotulo="Pular descanso" onClick={() => void encerrarDescanso()}>
              <IconePular aria-hidden width={20} height={20} />
            </BotaoBarra>
          </>
        )}
      </div>

      {mostrarConvite && (
        <div className="flex items-center gap-2 border-t border-borda py-1 pr-2 pl-3 text-sm">
          <IconeNotificacao aria-hidden width={18} height={18} className="shrink-0 text-texto-2" />
          <span className="flex-1 text-texto-2">Avisar com notificação?</span>
          <button
            type="button"
            onClick={() => void dispensarConvite()}
            className="min-h-11 rounded-lg px-2 text-texto-2 active:bg-superficie-alta"
          >
            Agora não
          </button>
          <button
            type="button"
            onClick={() => void ativarNotificacao()}
            className="min-h-11 rounded-lg px-3 font-semibold text-ouro active:bg-superficie-alta"
          >
            Ativar
          </button>
        </div>
      )}

      <div
        aria-hidden
        className="h-1 bg-ouro transition-[width] duration-200 ease-linear"
        style={{ width: `${Math.min(100, progresso * 100)}%` }}
      />
    </section>
  )
}

function BotaoBarra({
  rotulo,
  onClick,
  children,
}: {
  rotulo: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      onClick={onClick}
      className="numeros flex h-12 min-w-12 shrink-0 items-center justify-center rounded-xl bg-superficie-alta px-2.5 text-sm font-semibold active:bg-borda"
    >
      {children}
    </button>
  )
}
