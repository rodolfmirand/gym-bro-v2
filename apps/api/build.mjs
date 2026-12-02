// Empacota a API num único arquivo. Só as dependências declaradas da própria API ficam externas
// (resolvidas em node_modules); pacotes do workspace (@gymbro/*, em TypeScript) e as dependências
// deles (ex.: zod) entram no bundle.
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'

const { version, dependencies = {} } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
)
const externos = Object.entries(dependencies)
  .filter(([, versao]) => !String(versao).startsWith('workspace:'))
  .map(([nome]) => nome)
const ehExterno = (caminho) =>
  caminho.startsWith('node:') || externos.some((n) => caminho === n || caminho.startsWith(`${n}/`))

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.js',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  sourcemap: true,
  define: { __VERSAO_API__: JSON.stringify(version) },
  plugins: [
    {
      name: 'dependencias-da-api-externas',
      setup(b) {
        b.onResolve({ filter: /^[^./]/ }, (args) =>
          ehExterno(args.path) ? { path: args.path, external: true } : undefined,
        )
      },
    },
  ],
})

console.log(`API ${version} empacotada em dist/index.js`)
