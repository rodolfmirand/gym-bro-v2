import { rotuloDiaSemana } from '@gymbro/shared'
import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { modeloPorSlug, resumoModelo } from '../../dados/modelos'
import { criarProgramaDoModelo } from '../../dados/programas'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { TagEquipamento } from '../../ui/TagEquipamento'
import { IconeFichas, IconeInfo, IconeVoltar } from '../../ui/icones'
import { useExercicios } from '../exercicios/dados'
import { caminhoPrograma } from './caminhos'
import { resumoSeries } from './prescricao'

/**
 * Prévia de um modelo sugerido (S2.5, ADR-0032): os dias da semana 1 com os exercícios. "Usar modelo" cria um
 * programa comum, editável, e abre ele.
 */
export function PreviaModelo() {
  const { slug } = useParams()
  const modelo = modeloPorSlug(slug)
  const exercicios = useExercicios()
  const navegar = useNavigate()
  const local = useLocation()
  const [criando, setCriando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const voltar = () => (local.key === 'default' ? navegar('/fichas') : navegar(-1))
  const botaoVoltar = <BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />

  if (!modelo)
    return (
      <Pagina titulo="Modelo" voltar={botaoVoltar}>
        <EstadoVazio
          icone={IconeFichas}
          titulo="Modelo não encontrado"
          texto="Veja os modelos disponíveis na aba Fichas."
          acao={<Botao onClick={() => navegar('/fichas')}>Ver fichas</Botao>}
        />
      </Pagina>
    )
  if (exercicios === undefined) return null
  const porId = new Map(exercicios.map((e) => [e.id, e]))

  async function usar() {
    if (!modelo) return
    setCriando(true)
    setErro(null)
    try {
      const programa = await criarProgramaDoModelo(modelo)
      // Troca a prévia pelo programa criado: voltar dali leva à lista de fichas.
      navegar(caminhoPrograma(programa.id), { replace: true })
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível criar o programa.')
      setCriando(false)
    }
  }

  return (
    <Pagina titulo={modelo.nome} voltar={botaoVoltar}>
      <p className="-mt-2 text-texto-2">{modelo.objetivo}</p>
      <p className="text-sm text-texto-2">{resumoModelo(modelo)}</p>

      {modelo.usaPercentual && (
        <p className="flex gap-2 rounded-xl bg-superficie p-3 text-sm">
          <IconeInfo aria-hidden width={20} height={20} className="shrink-0 text-ouro" />
          <span>
            Os levantamentos principais são em % do 1RM. Até o app estimar o seu 1RM pelo histórico,
            você escolhe a carga na hora.
          </span>
        </p>
      )}

      <h2 className="text-sm font-semibold text-texto-2">Semana 1</h2>
      {modelo.dias.map((dia) => (
        <Card key={dia.nome} titulo={`${rotuloDiaSemana[dia.diaSemana]} · ${dia.nome}`}>
          <ol className="-mx-4 divide-y divide-borda border-t border-borda">
            {dia.exercicios.map((ex) => {
              const exercicio = porId.get(ex.exercicioId)
              if (!exercicio) return null
              return (
                <li key={ex.exercicioId} className="flex min-h-14 items-center gap-3 px-4 py-2">
                  {/* Músculo em destaque; o equipamento vai como tag (ADR-0033). */}
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-superficie-alta">
                    <IconeMusculo grupo={exercicio.musculosPrimarios[0] ?? 'peito'} tamanho={40} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{exercicio.nome}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-texto-2">
                      <span>{resumoSeries(ex.series(0), exercicio.modoCargaPadrao)}</span>
                      <TagEquipamento equipamento={exercicio.equipamento} />
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
        </Card>
      ))}

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      <div className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10">
        <Botao
          larguraTotal
          disabled={criando}
          onClick={() => void usar()}
          className="shadow-lg shadow-black/60"
        >
          {criando ? 'Criando…' : 'Usar modelo'}
        </Botao>
      </div>
    </Pagina>
  )
}
