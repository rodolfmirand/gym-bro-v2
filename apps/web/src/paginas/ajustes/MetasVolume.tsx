import {
  GrupoMuscular,
  rotuloGrupoMuscular,
  type GrupoMuscular as Grupo,
  type MetaSeries,
} from '@gymbro/shared'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { salvarConfiguracoes, useConfiguracoes } from '../../dados/configuracoes'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { Stepper } from '../../ui/componentes/Stepper'
import { IconeAvancar, IconeConfirmar, IconeMeta, IconeRemover, IconeVoltar } from '../../ui/icones'

/** Faixa com que uma meta nova começa (ADR-0049). */
const META_INICIAL: MetaSeries = { min: 10, max: 20 }
/** Grupos do atalho "Usar 10–20 nos grupos principais" (ADR-0049). */
const PRINCIPAIS: Grupo[] = [
  'peito',
  'costas',
  'deltoide_lateral',
  'biceps',
  'triceps',
  'quadriceps',
  'posteriores_coxa',
  'gluteos',
]

/** "10–20 séries", "12 séries". */
export function textoMeta(meta: MetaSeries): string {
  return meta.min === meta.max ? `${meta.min} séries` : `${meta.min}–${meta.max} séries`
}

/**
 * Metas de séries semanais por grupo muscular (S4.6, ADR-0049): uma faixa por grupo, editada numa folha com
 * mínimo e máximo. Salva ao tocar em "Salvar".
 */
export function MetasVolume() {
  const navegar = useNavigate()
  const local = useLocation()
  const config = useConfiguracoes()
  const [editando, setEditando] = useState<Grupo | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  const voltar = () => (local.key === 'default' ? navegar('/ajustes') : navegar(-1))
  if (!config) return null
  const metas = config.metasSeriesSemanais
  const nenhuma = Object.keys(metas).length === 0

  async function salvar(mudanca: Partial<Record<Grupo, MetaSeries | undefined>>) {
    setErro(null)
    const novas = { ...metas, ...mudanca }
    for (const g of Object.keys(novas) as Grupo[]) if (!novas[g]) delete novas[g]
    try {
      await salvarConfiguracoes({ metasSeriesSemanais: novas })
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  return (
    <Pagina
      titulo="Metas de volume"
      voltar={<BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />}
    >
      <p className="-mt-2 text-sm text-texto-2">
        Séries por semana em cada grupo muscular. O músculo secundário de um exercício conta meia
        série. O gráfico de volume, na aba Progresso, compara a semana com a meta.
      </p>

      {nenhuma && (
        <Botao
          variante="secundario"
          icone={IconeMeta}
          larguraTotal
          onClick={() =>
            void salvar(Object.fromEntries(PRINCIPAIS.map((g) => [g, { ...META_INICIAL }])))
          }
        >
          Usar 10–20 nos grupos principais
        </Botao>
      )}

      <ul className="divide-y divide-borda overflow-hidden rounded-2xl border border-borda bg-superficie">
        {GrupoMuscular.options.map((g) => {
          const meta = metas[g]
          return (
            <li key={g}>
              <button
                type="button"
                onClick={() => setEditando(g)}
                className="flex min-h-14 w-full items-center gap-3 px-4 text-left active:bg-superficie-alta"
              >
                <span className="flex-1 font-medium">{rotuloGrupoMuscular[g]}</span>
                <span className={meta ? 'numeros text-texto' : 'text-sm text-texto-2'}>
                  {meta ? textoMeta(meta) : 'Sem meta'}
                </span>
                <IconeAvancar
                  aria-hidden
                  width={18}
                  height={18}
                  className="shrink-0 text-texto-2"
                />
              </button>
            </li>
          )
        })}
      </ul>

      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}

      <FolhaInferior
        aberta={editando !== null}
        onFechar={() => setEditando(null)}
        titulo={editando ? rotuloGrupoMuscular[editando] : 'Meta'}
      >
        {editando && (
          <EditorMeta
            key={editando}
            inicial={metas[editando] ?? META_INICIAL}
            temMeta={metas[editando] !== undefined}
            onSalvar={(meta) => {
              setEditando(null)
              void salvar({ [editando]: meta })
            }}
            onRemover={() => {
              setEditando(null)
              void salvar({ [editando]: undefined })
            }}
          />
        )}
      </FolhaInferior>
    </Pagina>
  )
}

function EditorMeta({
  inicial,
  temMeta,
  onSalvar,
  onRemover,
}: {
  inicial: MetaSeries
  temMeta: boolean
  onSalvar: (meta: MetaSeries) => void
  onRemover: () => void
}) {
  const [meta, setMeta] = useState(inicial)
  return (
    <div className="flex flex-col gap-3">
      {/* Se um passar do outro, o outro acompanha (ADR-0049). */}
      <Stepper
        rotulo="Mínimo"
        digitavel
        valor={meta.min}
        min={0}
        max={60}
        casas={0}
        unidade="séries"
        onChange={(v) => {
          const min = Math.round(v)
          setMeta((m) => ({ min, max: Math.max(m.max, min) }))
        }}
      />
      <Stepper
        rotulo="Máximo"
        digitavel
        valor={meta.max}
        min={0}
        max={60}
        casas={0}
        unidade="séries"
        onChange={(v) => {
          const max = Math.round(v)
          setMeta((m) => ({ min: Math.min(m.min, max), max }))
        }}
      />
      <div className="mt-1 flex gap-2">
        {temMeta && (
          <Botao variante="fantasma" icone={IconeRemover} className="flex-1" onClick={onRemover}>
            Remover meta
          </Botao>
        )}
        <Botao icone={IconeConfirmar} className="flex-1" onClick={() => onSalvar(meta)}>
          Salvar
        </Botao>
      </div>
    </div>
  )
}
