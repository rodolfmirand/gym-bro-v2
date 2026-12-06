import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import './estilos.css'
import { semearBiblioteca } from './dados/semente'
import { pedirArmazenamentoPersistente } from './pwa/armazenamento'
import { roteador } from './rotas'
import { garantirInscricao } from './pwa/push'
import { iniciarSync } from './sync/sincronizar'

const raiz = document.getElementById('raiz')
if (!raiz) throw new Error('Elemento #raiz não encontrado')

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={roteador} />
  </StrictMode>,
)

// Só em desenvolvimento: expõe o banco e o repositório no console para testes manuais.
if (import.meta.env.DEV) {
  void Promise.all([import('./dados/banco'), import('./dados/repositorio')]).then(([b, r]) => {
    Object.assign(window, { gymbro: { banco: b.banco, repositorio: r.repositorio } })
  })
}

// Primeira abertura: pede armazenamento persistente para os dados locais (ADR-0005).
void pedirArmazenamentoPersistente()

// Grava ou atualiza a biblioteca de exercícios no banco local (S1.3).
// Depois dela, a sincronização: na abertura e nos gatilhos automáticos (ADR-0050).
semearBiblioteca()
  .catch((erro: unknown) => console.error('Falha ao gravar a biblioteca', erro))
  .finally(() => {
    iniciarSync()
    // Push do fim do descanso: renova a inscrição a cada abertura (ADR-0052).
    void garantirInscricao()
  })
