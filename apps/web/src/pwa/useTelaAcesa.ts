import { useEffect } from 'react'

/**
 * Mantém a tela acesa enquanto `ativo` (ADR-0008, ADR-0040). O navegador solta o bloqueio quando o app sai da
 * tela; ao voltar, pede de novo. Sem suporte à API, não faz nada.
 */
export function useTelaAcesa(ativo: boolean) {
  useEffect(() => {
    if (!ativo || !('wakeLock' in navigator)) return
    let bloqueio: WakeLockSentinel | null = null
    let ativoAqui = true
    const pedir = async () => {
      if (document.visibilityState !== 'visible' || (bloqueio && !bloqueio.released)) return
      try {
        const novo = await navigator.wakeLock.request('screen')
        if (ativoAqui) bloqueio = novo
        else void novo.release()
      } catch {
        // Recusado (ex.: bateria fraca): o treino segue sem a tela acesa.
      }
    }
    void pedir()
    document.addEventListener('visibilitychange', pedir)
    return () => {
      ativoAqui = false
      document.removeEventListener('visibilitychange', pedir)
      void bloqueio?.release()
    }
  }, [ativo])
}
