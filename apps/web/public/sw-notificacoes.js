// Importado pelo service worker gerado (vite.config.ts → workbox.importScripts).

// Web Push do fim do descanso (ADR-0052). Com o app visível, o bipe e a vibração já avisaram: não mostra nada.
// A etiqueta é a mesma da notificação local, então uma substitui a outra sem tocar de novo.
self.addEventListener('push', (evento) => {
  let dados = {}
  try {
    dados = evento.data ? evento.data.json() : {}
  } catch {
    dados = {}
  }
  evento.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      if (janelas.some((janela) => janela.visibilityState === 'visible')) return
      return self.registration.showNotification(dados.titulo || 'Descanso acabou', {
        body: dados.corpo || 'Bora para a próxima série!',
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: dados.tag || 'descanso',
        data: { url: dados.url || '/' },
      })
    }),
  )
})

// Tocar na notificação do descanso (ADR-0040) traz o app de volta; se ele não está aberto, abre o treino.
// Não navega a janela aberta: recarregar perderia os valores ainda não concluídos da tela (ADR-0038).
self.addEventListener('notificationclick', (evento) => {
  evento.notification.close()
  const url = (evento.notification.data && evento.notification.data.url) || '/'
  evento.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      const aberta = janelas.find((janela) => 'focus' in janela)
      return aberta ? aberta.focus() : self.clients.openWindow(url)
    }),
  )
})
