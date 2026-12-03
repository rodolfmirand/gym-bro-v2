import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { descartarSessao, useSessao } from '../../dados/sessoes'
import { Pagina } from '../../layout/Pagina'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { IconeMenu, IconeRemover, IconeTreinar, IconeVoltar } from '../../ui/icones'
import { TagEquipamento } from '../../ui/TagEquipamento'
import { ItemMenu } from '../fichas/ItemMenu'
import { formatarDescanso, resumoSeries } from '../fichas/prescricao'

const formatoHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

/**
 * Tela da sessão de treino (S3.1, ADR-0037). Por enquanto mostra o plano copiado da ficha e permite descartar;
 * registrar as séries é a S3.2 e finalizar, a S3.6. Voltar não encerra a sessão: ela continua em andamento.
 */
export function TelaSessao() {
  const { id } = useParams()
  const navegar = useNavigate()
  const dados = useSessao(id)
  const [folha, setFolha] = useState<'menu' | 'descartar' | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  const botaoVoltar = (
    <BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={() => navegar('/')} />
  )

  if (dados === undefined) return null
  if (dados === null)
    return (
      <Pagina titulo="Treino" voltar={botaoVoltar}>
        <EstadoVazio
          icone={IconeTreinar}
          titulo="Treino não encontrado"
          texto="Ele pode ter sido descartado."
          acao={<Botao onClick={() => navegar('/')}>Ir para Treinar</Botao>}
        />
      </Pagina>
    )

  const { sessao, titulo, programa, semana, exercicios } = dados
  const contexto = [
    programa?.nome,
    semana && `semana ${semana.ordem + 1}`,
    sessao.deload && 'deload',
    `começou às ${formatoHora.format(sessao.iniciadaEm)}`,
  ].filter(Boolean)

  async function descartar() {
    setFolha(null)
    try {
      await descartarSessao(sessao.id)
      navegar('/', { replace: true })
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível descartar o treino.')
    }
  }

  return (
    <Pagina
      titulo={titulo}
      voltar={botaoVoltar}
      acao={
        <BotaoIcone icone={IconeMenu} rotulo="Opções do treino" onClick={() => setFolha('menu')} />
      }
    >
      <p className="-mt-2 text-sm text-texto-2 first-letter:uppercase">{contexto.join(' · ')}</p>

      {exercicios.length === 0 ? (
        <EstadoVazio
          icone={IconeTreinar}
          titulo="Nenhum exercício ainda"
          texto="Os exercícios do treino aparecem aqui."
        />
      ) : (
        <ol className="divide-y divide-borda overflow-hidden rounded-2xl border border-borda bg-superficie">
          {exercicios.map(({ exercicioSessao: e, exercicio }) => (
            <li key={e.id} className="flex min-h-16 items-center gap-3 px-4 py-2">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-superficie-alta">
                {exercicio && (
                  <IconeMusculo grupo={exercicio.musculosPrimarios[0] ?? 'peito'} tamanho={40} />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">
                  {e.grupoSuperset !== null && (
                    <span className="mr-1.5 text-xs font-semibold text-ouro">
                      {e.grupoSuperset}
                    </span>
                  )}
                  {exercicio?.nome ?? 'Exercício removido'}
                </span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-texto-2">
                  <span>
                    {resumoSeries(e.series, e.modoCarga)} · descanso{' '}
                    {formatarDescanso(e.descansoSegundos)}
                  </span>
                  {exercicio && <TagEquipamento equipamento={exercicio.equipamento} />}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      <FolhaInferior
        aberta={folha === 'menu'}
        onFechar={() => setFolha((f) => (f === 'menu' ? null : f))}
        titulo="Opções do treino"
      >
        <ul className="-mx-4">
          <ItemMenu
            icone={IconeRemover}
            rotulo="Descartar treino"
            descricao="Apaga este treino e as séries feitas nele."
            perigo
            onClick={() => setFolha('descartar')}
          />
        </ul>
      </FolhaInferior>

      <FolhaInferior
        aberta={folha === 'descartar'}
        onFechar={() => setFolha((f) => (f === 'descartar' ? null : f))}
        titulo="Descartar o treino?"
      >
        <p className="text-texto-2">
          O treino e as séries feitas nele serão apagados. A ficha não muda.
        </p>
        <div className="flex flex-col gap-2">
          <Botao variante="perigo" larguraTotal onClick={() => void descartar()}>
            Descartar
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={() => setFolha(null)}>
            Cancelar
          </Botao>
        </div>
      </FolhaInferior>
    </Pagina>
  )
}
