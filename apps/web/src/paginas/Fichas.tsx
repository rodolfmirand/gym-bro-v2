import { Pagina } from '../layout/Pagina'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { IconeFichas } from '../ui/icones'

export function Fichas() {
  return (
    <Pagina titulo="Fichas">
      <EstadoVazio
        icone={IconeFichas}
        titulo="Nenhuma ficha ainda"
        texto="Em breve você vai montar suas fichas do zero ou a partir de modelos prontos."
      />
    </Pagina>
  )
}
