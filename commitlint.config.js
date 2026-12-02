// Padrão de commits do projeto (ADR-0019): Conventional Commits, em inglês, sempre com escopo e sem co-autor.
// Exemplo: feat(web): add rest timer to workout screen

/** Escopos aceitos. Para um escopo novo, adicione aqui e no ADR-0019. */
const escopos = [
  'web', // app React (apps/web)
  'api', // API Hono (apps/api)
  'shared', // tipos e schemas compartilhados (packages/shared)
  'db', // schema, migrations e banco
  'ui', // tema, ícones e componentes base
  'pwa', // manifest, service worker, offline
  'sync', // sincronização entre dispositivos
  'docs', // README, guias e sprints
  'adr', // registros de decisão
  'deps', // dependências
  'infra', // Docker, Railway, deploy
  'tooling', // configs de build, lint, format, hooks, Claude Code
  'release', // versão e changelog
]

/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        // Sem trailers de co-autoria (Co-authored-by / Co-Authored-By).
        'gymbro/sem-coautor': ({ raw }) => [
          !/^co-authored-by:/im.test(raw ?? ''),
          'remove the Co-authored-by trailer: commits have no co-author',
        ],
        // Cabeçalho em inglês: barra letras acentuadas (sinal claro de texto em PT-BR).
        'gymbro/cabecalho-em-ingles': ({ header }) => [
          !/[À-ÿ]/.test(header ?? ''),
          'write the commit header in English (no accented letters)',
        ],
      },
    },
  ],
  rules: {
    'scope-empty': [2, 'never'],
    'scope-enum': [2, 'always', escopos],
    'gymbro/sem-coautor': [2, 'always'],
    'gymbro/cabecalho-em-ingles': [2, 'always'],
  },
}
