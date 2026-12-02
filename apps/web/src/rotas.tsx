import { createBrowserRouter } from 'react-router'
import { LayoutApp } from './layout/LayoutApp'
import { Ajustes } from './paginas/ajustes/Ajustes'
import { CatalogoComponentes } from './paginas/ajustes/CatalogoComponentes'
import { Fichas } from './paginas/Fichas'
import { Historico } from './paginas/Historico'
import { Progresso } from './paginas/Progresso'
import { Treinar } from './paginas/Treinar'

export const roteador = createBrowserRouter([
  {
    element: <LayoutApp />,
    children: [
      { index: true, element: <Treinar /> },
      { path: 'fichas', element: <Fichas /> },
      { path: 'historico', element: <Historico /> },
      { path: 'progresso', element: <Progresso /> },
      { path: 'ajustes', element: <Ajustes /> },
      { path: 'ajustes/componentes', element: <CatalogoComponentes /> },
      { path: '*', element: <Treinar /> },
    ],
  },
])
