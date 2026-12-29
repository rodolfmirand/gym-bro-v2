import { MAX_DESCRICAO_PROGRAMA } from '@gymbro/shared'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { criarPrograma, editarPrograma, useEstruturaPrograma } from '../../dados/programas'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { cx } from '../../ui/cx'
import { IconeFichas, IconeVoltar } from '../../ui/icones'
import { caminhoPrograma } from './caminhos'

/** Criar (`/fichas/novo`) ou editar (`/fichas/:id/editar`) nome e descrição de um programa (S2.1). */
export function FormularioPrograma() {
  const { id } = useParams()
  const estrutura = useEstruturaPrograma(id)
  const navegar = useNavigate()

  if (!id) return <Formulario />
  if (estrutura === undefined) return null
  if (estrutura === null)
    return (
      <Pagina titulo="Editar programa">
        <EstadoVazio
          icone={IconeFichas}
          titulo="Programa não encontrado"
          texto="Ele pode ter sido excluído."
          acao={<Botao onClick={() => navegar('/fichas')}>Ver fichas</Botao>}
        />
      </Pagina>
    )
  return (
    <Formulario
      key={id}
      id={id}
      inicial={{ nome: estrutura.programa.nome, descricao: estrutura.programa.descricao }}
    />
  )
}

function Formulario({
  id,
  inicial = { nome: '', descricao: '' },
}: {
  id?: string
  inicial?: { nome: string; descricao: string }
}) {
  const navegar = useNavigate()
  const local = useLocation()
  const [nome, setNome] = useState(inicial.nome)
  const [descricao, setDescricao] = useState(inicial.descricao)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  const voltar = () =>
    local.key === 'default' ? navegar(id ? caminhoPrograma(id) : '/fichas') : navegar(-1)

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    if (!nome.trim()) {
      setErro('Dê um nome ao programa.')
      return
    }
    setSalvando(true)
    try {
      if (id) {
        await editarPrograma(id, { nome, descricao })
        voltar()
      } else {
        const programa = await criarPrograma({ nome, descricao })
        // Troca o formulário pelo programa: voltar dali leva à lista, não ao formulário.
        navegar(caminhoPrograma(programa.id), { replace: true })
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
      setSalvando(false)
    }
  }

  return (
    <Pagina
      titulo={id ? 'Editar programa' : 'Novo programa'}
      voltar={<BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />}
    >
      <form onSubmit={salvar} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="nome-programa"
            className="text-xs font-semibold tracking-wider text-texto-2 uppercase"
          >
            Nome
          </label>
          <input
            id="nome-programa"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value)
              setErro(null)
            }}
            maxLength={80}
            autoComplete="off"
            autoCapitalize="sentences"
            placeholder="Ex.: Powerbuilding seg a sáb"
            aria-invalid={Boolean(erro)}
            aria-describedby={erro ? 'erro-programa' : undefined}
            className={cx(
              'h-12 w-full rounded-xl bg-superficie px-4 text-base placeholder:text-texto-2/70 focus:outline-none',
              erro ? 'ring-1 ring-alerta' : 'focus:ring-1 focus:ring-ouro/60',
            )}
          />
          {erro && (
            <p id="erro-programa" role="alert" className="text-sm text-alerta">
              {erro}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="descricao-programa"
            className="text-xs font-semibold tracking-wider text-texto-2 uppercase"
          >
            Descrição <span className="font-normal tracking-normal normal-case">(opcional)</span>
          </label>
          <textarea
            id="descricao-programa"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            maxLength={MAX_DESCRICAO_PROGRAMA}
            rows={13}
            placeholder="Objetivo, de onde veio, observações…"
            className="w-full resize-none rounded-xl bg-superficie px-4 py-3 text-base placeholder:text-texto-2/70 focus:ring-1 focus:ring-ouro/60 focus:outline-none"
          />
        </div>

        {!id && (
          <p className="text-sm text-texto-2">
            O programa começa com a semana 1. Depois você adiciona os dias de treino e mais semanas.
          </p>
        )}

        <Botao type="submit" larguraTotal disabled={salvando}>
          {id ? 'Salvar' : 'Criar programa'}
        </Botao>
      </form>
    </Pagina>
  )
}
