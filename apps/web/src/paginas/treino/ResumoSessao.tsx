import { Navigate, useNavigate, useParams } from 'react-router'
import type { Recorde } from '@gymbro/shared'
import { rotuloRecorde, valorRecorde } from '../../dados/recordes'
import { formatarDuracao, resumoSessao } from '../../dados/resumo'
import { useSessao } from '../../dados/sessoes'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { EstadoVazio } from '../../ui/componentes/EstadoVazio'
import { formatarNumero } from '../../ui/formato'
import {
  IconeConfirmar,
  IconeNota,
  IconeRecordeAtivo,
  IconeTreinar,
  IconeVoltar,
} from '../../ui/icones'

const formatoData = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const kg = (valor: number) => `${formatarNumero(Math.round(valor), 0)} kg`

/**
 * Resumo do treino finalizado (S3.6, ADR-0042): duração, séries, tonelagem e exercícios, e as séries de cada
 * exercício. "Concluir" volta para a aba Treinar sem deixar o resumo no histórico de navegação.
 */
export function ResumoSessao() {
  const { id } = useParams()
  const navegar = useNavigate()
  const dados = useSessao(id)
  const concluir = () => navegar('/', { replace: true })
  const botaoVoltar = <BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={concluir} />

  if (dados === undefined) return null
  if (dados === null)
    return (
      <Pagina titulo="Resumo" voltar={botaoVoltar}>
        <EstadoVazio
          icone={IconeTreinar}
          titulo="Treino não encontrado"
          texto="Ele pode ter sido descartado."
          acao={<Botao onClick={concluir}>Ir para Treinar</Botao>}
        />
      </Pagina>
    )

  const { sessao, titulo, exercicios, recordes } = dados
  // Ainda em andamento: o resumo só existe depois de finalizar.
  if (sessao.terminadaEm === null) return <Navigate to={`/treino/${sessao.id}`} replace />

  const data = formatoData.format(sessao.iniciadaEm)
  if (sessao.pulada)
    return (
      <Pagina titulo="Treino pulado" voltar={botaoVoltar}>
        <p className="-mt-2 text-texto-2">
          {titulo} · <span className="first-letter:uppercase">{data}</span>
        </p>
        <Botao larguraTotal onClick={concluir}>
          Voltar
        </Botao>
      </Pagina>
    )

  const resumo = resumoSessao(sessao, exercicios)
  // Recordes do treino (ADR-0045): o último de cada tipo por exercício, na ordem da sessão.
  const linhasRecorde = exercicios.flatMap(({ exercicioSessao, exercicio, feitas }) => {
    const porTipo = new Map<string, Recorde>()
    for (const f of [...feitas].sort((a, b) => a.concluidaEm - b.concluidaEm))
      for (const r of recordes.get(f.id) ?? []) porTipo.set(`${r.base}:${r.tipo}`, r)
    return [...porTipo.values()].map((r) => ({
      chave: `${exercicioSessao.id}:${r.base}:${r.tipo}`,
      nome: exercicio?.nome ?? 'Exercício removido',
      texto: `${rotuloRecorde[r.tipo]} ${valorRecorde(r)}`,
    }))
  })
  const numeros = [
    { rotulo: 'Duração', valor: formatarDuracao(resumo.duracaoMs) },
    { rotulo: 'Séries', valor: String(resumo.series) },
    { rotulo: 'Tonelagem', valor: kg(resumo.tonelagemKg) },
    { rotulo: 'Exercícios', valor: String(resumo.exercicios.length) },
  ]

  return (
    <Pagina titulo="Treino concluído" voltar={botaoVoltar}>
      <div className="-mt-3">
        <p className="text-xl font-bold tracking-tight">{titulo}</p>
        <p className="text-sm text-texto-2 first-letter:uppercase">{data}</p>
      </div>

      <dl className="grid grid-cols-2 gap-2">
        {numeros.map(({ rotulo, valor }) => (
          <div key={rotulo} className="rounded-2xl border border-borda bg-superficie p-3">
            <dt className="text-sm text-texto-2">{rotulo}</dt>
            <dd className="numeros text-2xl font-bold">{valor}</dd>
          </div>
        ))}
      </dl>

      {linhasRecorde.length > 0 && (
        <Card
          titulo={
            <span className="flex items-center gap-2">
              <IconeRecordeAtivo aria-hidden width={18} height={18} className="text-ouro" />
              {linhasRecorde.length === 1 ? '1 recorde' : `${linhasRecorde.length} recordes`}
            </span>
          }
          className="border-ouro/60"
        >
          <ul className="-mx-4 -mb-4 divide-y divide-borda border-t border-borda">
            {linhasRecorde.map((l) => (
              <li key={l.chave} className="flex items-baseline gap-3 px-4 py-2.5">
                <span className="min-w-0 flex-1 font-medium">{l.nome}</span>
                <span className="numeros shrink-0 text-sm font-semibold text-ouro">{l.texto}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {resumo.exercicios.length > 0 && (
        <Card titulo="Exercícios">
          <ol className="-mx-4 -mb-4 divide-y divide-borda border-t border-borda">
            {resumo.exercicios.map(({ exercicioSessao, exercicio, texto, tonelagemKg }) => (
              <li key={exercicioSessao.id} className="flex items-start gap-3 px-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {exercicioSessao.grupoSuperset !== null && (
                      <span className="mr-1.5 text-xs font-semibold text-ouro">
                        {exercicioSessao.grupoSuperset}
                      </span>
                    )}
                    {exercicio?.nome ?? 'Exercício removido'}
                  </span>
                  <span className="numeros block text-sm text-texto-2">
                    {texto ?? 'Só aquecimento'}
                  </span>
                </span>
                {tonelagemKg > 0 && (
                  <span className="numeros shrink-0 text-sm text-texto-2">{kg(tonelagemKg)}</span>
                )}
              </li>
            ))}
          </ol>
        </Card>
      )}

      {sessao.notas && (
        <Card>
          <p className="flex gap-2 text-sm text-texto-2">
            <IconeNota aria-hidden width={16} height={16} className="mt-0.5 shrink-0" />
            <span className="min-w-0 break-words whitespace-pre-line">{sessao.notas}</span>
          </p>
        </Card>
      )}

      <Botao icone={IconeConfirmar} larguraTotal onClick={concluir}>
        Concluir
      </Botao>
    </Pagina>
  )
}
