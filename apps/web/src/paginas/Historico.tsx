import { Pagina } from '../layout/Pagina'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { IconeHistorico } from '../ui/icones'

export function Historico() {
  return (
    <Pagina titulo="Histórico">
      <EstadoVazio
        icone={IconeHistorico}
        titulo="Nenhum treino registrado"
        texto="Seus treinos finalizados aparecem aqui, organizados no calendário."
      />
    </Pagina>
  )
}
