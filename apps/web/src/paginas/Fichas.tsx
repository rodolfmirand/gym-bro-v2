import { Link } from 'react-router'
import { Pagina } from '../layout/Pagina'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { IconeAvancar, IconeExercicios, IconeFichas } from '../ui/icones'
import { filtrarExercicios } from './exercicios/busca'
import { useExercicios } from './exercicios/dados'

export function Fichas() {
  const exercicios = useExercicios()
  const total = exercicios
    ? filtrarExercicios(exercicios, { texto: '', grupo: null, equipamento: null }).length
    : null

  return (
    <Pagina titulo="Fichas">
      {/* A biblioteca de exercícios fica dentro da aba Fichas (ADR-0025). */}
      <Link
        to="/exercicios"
        className="flex min-h-16 items-center gap-4 rounded-2xl border border-borda bg-superficie p-4 active:bg-superficie-alta"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ouro/15 text-ouro">
          <IconeExercicios aria-hidden width={24} height={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Exercícios</span>
          <span className="block text-sm text-texto-2">
            {total === null ? 'Biblioteca de exercícios' : `${total} na biblioteca`}
          </span>
        </span>
        <IconeAvancar aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
      </Link>

      <EstadoVazio
        icone={IconeFichas}
        titulo="Nenhuma ficha ainda"
        texto="Em breve você vai montar suas fichas do zero ou a partir de modelos prontos."
      />
    </Pagina>
  )
}
