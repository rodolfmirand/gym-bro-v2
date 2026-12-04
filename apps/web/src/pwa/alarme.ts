// Aviso do fim do descanso (ADR-0008, ADR-0040): vibração e bipe com o app visível; notificação local em segundo
// plano. O bipe é gerado na hora (Web Audio), sem arquivo de som, e funciona offline.

let contexto: AudioContext | null = null

/**
 * Prepara o som. O navegador só libera o áudio depois de um toque do usuário, então isto é chamado no toque que
 * conclui a série; o bipe do fim do descanso, minutos depois, já sai.
 */
export function prepararSom() {
  try {
    contexto ??= new AudioContext()
    if (contexto.state === 'suspended') void contexto.resume()
  } catch {
    contexto = null
  }
}

/** Três bipes curtos e três pulsos de vibração. */
export function tocarAlarme() {
  navigator.vibrate?.([200, 100, 200, 100, 200])
  if (!contexto) return
  const inicio = contexto.currentTime + 0.05
  for (let i = 0; i < 3; i++) {
    const t = inicio + i * 0.3
    const osc = contexto.createOscillator()
    const volume = contexto.createGain()
    osc.type = 'sine'
    osc.frequency.value = 880
    volume.gain.setValueAtTime(0.0001, t)
    volume.gain.exponentialRampToValueAtTime(0.5, t + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
    osc.connect(volume).connect(contexto.destination)
    osc.start(t)
    osc.stop(t + 0.22)
  }
}

export const notificacaoSuportada = () => typeof Notification !== 'undefined'

/** Notificação local; tocar nela abre `url` (ver `public/sw-notificacoes.js`). */
export async function notificar(titulo: string, corpo: string, url: string) {
  if (!notificacaoSuportada() || Notification.permission !== 'granted') return
  const opcoes: NotificationOptions = {
    body: corpo,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: 'descanso',
    data: { url },
  }
  // Pelo service worker quando há um (no Android, `new Notification` não funciona); sem ele, direto.
  const registro = await navigator.serviceWorker?.getRegistration()
  if (registro) await registro.showNotification(titulo, opcoes)
  else new Notification(titulo, opcoes)
}
