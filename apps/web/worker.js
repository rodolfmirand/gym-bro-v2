// Roda só em /assets/* (ADR-0066). Um arquivo que falta não pode virar o index.html: o service worker o guardaria
// como código do app. Com 404, a atualização falha inteira e o aparelho continua com a versão anterior.
export default {
  async fetch(request, env) {
    const resposta = await env.ASSETS.fetch(request)
    if (!resposta.headers.get('Content-Type')?.includes('text/html')) return resposta
    return new Response('Arquivo não encontrado.', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    })
  },
}
