import { createBrowserRouter } from 'react-router'
import { LayoutApp } from './layout/LayoutApp'
import { Ajustes } from './paginas/ajustes/Ajustes'
import { CatalogoComponentes } from './paginas/ajustes/CatalogoComponentes'
import { DetalheExercicio } from './paginas/exercicios/DetalheExercicio'
import { GrupoExercicios } from './paginas/exercicios/GrupoExercicios'
import { ListaExercicios } from './paginas/exercicios/ListaExercicios'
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
      { path: 'exercicios', element: <ListaExercicios /> },
      { path: 'exercicios/grupo/:grupo', element: <GrupoExercicios /> },
      { path: 'exercicios/:id', element: <DetalheExercicio /> },
      { path: 'historico', element: <Historico /> },
      { path: 'progresso', element: <Progresso /> },
      { path: 'ajustes', element: <Ajustes /> },
      { path: 'ajustes/componentes', element: <CatalogoComponentes /> },
      { path: '*', element: <Treinar /> },
    ],
  },
])
