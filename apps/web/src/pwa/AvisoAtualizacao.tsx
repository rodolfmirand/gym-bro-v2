import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Botao } from '../ui/componentes/Botao'
import { IconeAtualizar, IconeConfirmar } from '../ui/icones'

/**
 * Registra o service worker e avisa quando há versão nova.
 * A atualização só acontece quando o usuário toca em "Atualizar", para nunca recarregar no meio de um treino.
 */
export function AvisoAtualizacao() {
  const {
    needRefresh: [temAtualizacao],
    offlineReady: [prontoOffline, setProntoOffline],
    updateServiceWorker,
  } = useRegisterSW()

  useEffect(() => {
    if (!prontoOffline) return
    const t = setTimeout(() => setProntoOffline(false), 4000)
    return () => clearTimeout(t)
  }, [prontoOffline, setProntoOffline])

  if (temAtualizacao) {
    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-2xl bg-superficie p-3 lg:shadow-lg lg:shadow-black/40"
      >
        <IconeAtualizar aria-hidden width={24} height={24} className="shrink-0 text-ouro" />
        <p className="flex-1 text-sm">Nova versão disponível.</p>
        <Botao onClick={() => updateServiceWorker(true)}>Atualizar</Botao>
      </div>
    )
  }

  if (prontoOffline) {
    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-2xl bg-superficie p-3 lg:shadow-lg lg:shadow-black/40"
      >
        <IconeConfirmar aria-hidden width={24} height={24} className="shrink-0 text-sucesso" />
        <p className="text-sm">Pronto para usar sem internet.</p>
      </div>
    )
  }

  return null
}
