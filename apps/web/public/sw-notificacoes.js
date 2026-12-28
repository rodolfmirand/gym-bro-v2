// Importado pelo service worker gerado (vite.config.ts → workbox.importScripts).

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
