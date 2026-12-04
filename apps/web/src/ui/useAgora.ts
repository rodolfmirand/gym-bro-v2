import { useEffect, useState } from 'react'

/**
 * Agora, atualizado a cada `intervalo` ms enquanto `ativo`, e na hora em que o app volta a ficar visível. Para
 * tempos calculados pelo relógio (descanso, cronômetro do treino), nunca por contagem.
 */
export function useAgora(ativo: boolean, intervalo = 250) {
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
