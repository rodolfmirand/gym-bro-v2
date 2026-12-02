import { existsSync } from 'node:fs'
import { relative } from 'node:path'
import { serveStatic } from '@hono/node-server/serve-static'
import type { Hono } from 'hono'
import { config } from './config'

/**
 * Serve o build do app web (mesmo serviço da API, ADR-0004), com fallback de SPA.
 * Cache: arquivos com hash ficam 1 ano; HTML, service worker e manifest nunca ficam em cache,
 * para o aviso de "nova versão" funcionar (S0.4).
 */
export function servirApp(app: Hono): void {
  if (!existsSync(config.pastaWeb)) {
    console.warn(`[web] build não encontrado em ${config.pastaWeb}; servindo só a API.`)
    return
  }
  // serveStatic resolve `root` a partir do diretório atual.
  const root = relative(process.cwd(), config.pastaWeb) || '.'

  app.use(
    '*',
    serveStatic({
      root,
      onFound: (caminho, c) => {
        const semCache = /(index\.html|sw\.js|workbox-[\w-]+\.js|manifest\.webmanifest)$/.test(caminho)
        c.header(
          'Cache-Control',
          semCache
            ? 'no-cache'
            : /[\\/]assets[\\/]/.test(caminho)
              ? 'public, max-age=31536000, immutable'
              : 'public, max-age=86400',
        )
      },
    }),
  )

  // Qualquer outra rota de navegação devolve o index.html (roteamento no cliente).
  app.get(
    '*',
    serveStatic({
      root,
      path: 'index.html',
      onFound: (_caminho, c) => {
        c.header('Cache-Control', 'no-cache')
      },
    }),
  )
}
