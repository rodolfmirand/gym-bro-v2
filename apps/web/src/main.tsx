import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import './estilos.css'
import { pedirArmazenamentoPersistente } from './pwa/armazenamento'
import { roteador } from './rotas'

const raiz = document.getElementById('raiz')
if (!raiz) throw new Error('Elemento #raiz não encontrado')

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={roteador} />
  </StrictMode>,
)

// Primeira abertura: pede armazenamento persistente para os dados locais (ADR-0005).
void pedirArmazenamentoPersistente()
