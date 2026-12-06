import { createBrowserRouter } from 'react-router'
import { LayoutApp } from './layout/LayoutApp'
import { Ajustes } from './paginas/ajustes/Ajustes'
import { CatalogoComponentes } from './paginas/ajustes/CatalogoComponentes'
import { Equipamento } from './paginas/ajustes/Equipamento'
import { MetasVolume } from './paginas/ajustes/MetasVolume'
import { DetalheExercicio } from './paginas/exercicios/DetalheExercicio'
import { ExerciciosArquivados } from './paginas/exercicios/ExerciciosArquivados'
import { FormularioExercicio } from './paginas/exercicios/FormularioExercicio'
import { GrupoExercicios } from './paginas/exercicios/GrupoExercicios'
import { ListaExercicios } from './paginas/exercicios/ListaExercicios'
import { Fichas } from './paginas/Fichas'
import { EditorDia } from './paginas/fichas/EditorDia'
import { FormularioPrograma } from './paginas/fichas/FormularioPrograma'
import { PreviaModelo } from './paginas/fichas/PreviaModelo'
import { PrescricaoExercicio } from './paginas/fichas/PrescricaoExercicio'
import { ProgramaComPainel } from './paginas/fichas/ProgramaComPainel'
import { SeletorExercicios } from './paginas/fichas/SeletorExercicios'
import { Historico } from './paginas/Historico'
import { AdicionarExercicioSessao } from './paginas/treino/AdicionarExercicioSessao'
import { ResumoSessao } from './paginas/treino/ResumoSessao'
import { TelaSessao } from './paginas/treino/TelaSessao'
import { Treinar } from './paginas/Treinar'

export const roteador = createBrowserRouter([
  {
    element: <LayoutApp />,
    children: [
      { index: true, element: <Treinar /> },
      { path: 'treino/:id', element: <TelaSessao /> },
      { path: 'treino/:id/adicionar', element: <AdicionarExercicioSessao /> },
      { path: 'treino/:id/resumo', element: <ResumoSessao /> },
      { path: 'fichas', element: <Fichas /> },
      { path: 'fichas/novo', element: <FormularioPrograma /> },
      { path: 'fichas/modelos/:slug', element: <PreviaModelo /> },
      { path: 'fichas/:id/editar', element: <FormularioPrograma /> },
      {
        // No PC, o dia, a busca e a prescrição abrem num painel ao lado da estrutura (ADR-0055).
        path: 'fichas/:id',
        element: <ProgramaComPainel />,
        children: [
          { path: 'dia/:diaId', element: <EditorDia /> },
          { path: 'dia/:diaId/adicionar', element: <SeletorExercicios /> },
          { path: 'dia/:diaId/exercicio/:prescritoId', element: <PrescricaoExercicio /> },
        ],
      },
      { path: 'exercicios', element: <ListaExercicios /> },
      { path: 'exercicios/grupo/:grupo', element: <GrupoExercicios /> },
      { path: 'exercicios/novo', element: <FormularioExercicio /> },
      { path: 'exercicios/arquivados', element: <ExerciciosArquivados /> },
      { path: 'exercicios/:id/editar', element: <FormularioExercicio /> },
      { path: 'exercicios/:id', element: <DetalheExercicio /> },
      { path: 'historico', element: <Historico /> },
      { path: 'historico/:id', element: <ResumoSessao origem="historico" /> },
      // Carregada só ao abrir a aba: o Recharts fica num pedaço à parte (ADR-0048).
      {
        path: 'progresso',
        lazy: () => import('./paginas/Progresso').then((m) => ({ Component: m.Progresso })),
      },
      { path: 'ajustes', element: <Ajustes /> },
      { path: 'ajustes/equipamento', element: <Equipamento /> },
      { path: 'ajustes/metas', element: <MetasVolume /> },
      { path: 'ajustes/componentes', element: <CatalogoComponentes /> },
      { path: '*', element: <Treinar /> },
    ],
  },
])
