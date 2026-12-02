import { Pagina } from '../layout/Pagina'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { IconeProgresso } from '../ui/icones'

export function Progresso() {
  return (
    <Pagina titulo="Progresso">
      <EstadoVazio
        icone={IconeProgresso}
        titulo="Sem dados ainda"
        texto="Recordes, 1RM estimado e volume semanal aparecem aqui depois dos primeiros treinos."
      />
    </Pagina>
  )
}
