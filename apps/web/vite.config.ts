import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import Icons from 'unplugin-icons/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// ADR-0004 (stack), ADR-0005 (offline-first), ADR-0013/0014 (ícones), ADR-0016 (biblioteca de ícones)
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    Icons({ compiler: 'jsx', jsx: 'react' }),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      // globPatterns já cobre os arquivos de public/; evita entradas duplicadas no precache.
      includeManifestIcons: false,
      manifest: {
        id: '/',
        name: 'Gymceratops',
        short_name: 'Gymceratops',
        description: 'Seu parceiro de treino: fichas, séries, recordes e progresso.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#111111',
        background_color: '#111111',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        // Clique na notificação do descanso (ADR-0040).
        importScripts: ['sw-notificacoes.js'],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
