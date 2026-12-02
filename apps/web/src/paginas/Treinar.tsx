import { useNavigate } from 'react-router'
import { Pagina } from '../layout/Pagina'
import { Botao } from '../ui/componentes/Botao'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { IconeFichas, IconeTreinar } from '../ui/icones'

export function Treinar() {
  const navegar = useNavigate()
  return (
    <Pagina titulo="Treinar">
      <EstadoVazio
        icone={IconeTreinar}
        titulo="Nenhuma ficha ativa"
        texto="Monte sua ficha na aba Fichas e o treino do dia aparece aqui."
        acao={
          <Botao variante="secundario" icone={IconeFichas} onClick={() => navegar('/fichas')}>
            Ir para Fichas
          </Botao>
        }
      />
    </Pagina>
  )
}
