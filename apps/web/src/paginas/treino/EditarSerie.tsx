import type { SerieExecutada } from '@gymbro/shared'
import { useState } from 'react'
import { RPE_MAX, RPE_MIN, detalheRpe, normalizarRpe, rpeInicial } from '../../dados/execucao'
import type { ValoresSerie } from '../../dados/sessoes'
import { Botao } from '../../ui/componentes/Botao'
import { Stepper } from '../../ui/componentes/Stepper'
import { formatarNumero } from '../../ui/formato'
import { IconeConfirmar, IconeRemover } from '../../ui/icones'
import { unidade } from './CardExercicio'

type Valores = Pick<ValoresSerie, 'cargaKg' | 'reps' | 'rpe' | 'notas'>

/**
 * Conteúdo da folha "Editar série" de um treino já feito (ADR-0047): carga, reps, RPE e nota, com "Salvar" e
 * "Excluir série" (confirmado na própria folha). Use com `key={serie.id}` para recomeçar a cada série.
 */
export function EditarSerie({
  serie,
  passoCarga,
  onSalvar,
  onExcluir,
}: {
  serie: SerieExecutada
  passoCarga: number
  onSalvar: (valores: Valores) => void
  onExcluir: () => void
}) {
  const [valores, setValores] = useState<Valores>({
    cargaKg: serie.cargaKg,
    reps: serie.reps,
    rpe: serie.rpe,
    notas: serie.notas,
  })
  const [confirmando, setConfirmando] = useState(false)
  const mudar = (m: Partial<Valores>) => setValores((v) => ({ ...v, ...m }))
  const { cargaKg, reps, rpe, notas } = valores

  if (confirmando)
    return (
      <div className="flex flex-col gap-4">
        <p className="text-texto-2">
          A série sai do treino, e os recordes e os números se recalculam. Não dá para desfazer.
        </p>
        <div className="flex flex-col gap-2">
          <Botao variante="perigo" icone={IconeRemover} larguraTotal onClick={onExcluir}>
            Excluir série
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={() => setConfirmando(false)}>
            Cancelar
          </Botao>
        </div>
      </div>
    )

  return (
    <div className="flex flex-col gap-3">
      <Stepper
        rotulo="Carga"
        digitavel
        valor={cargaKg}
        passo={passoCarga}
        min={0}
        max={1000}
        unidade={unidade[serie.modoCarga]}
        detalhe={
          serie.modoCarga === 'por_lado' ? `total ${formatarNumero(cargaKg * 2)} kg` : undefined
        }
        onChange={(v) => mudar({ cargaKg: v })}
      />
      <Stepper
        rotulo="Reps"
        digitavel
        valor={reps}
        min={0}
        max={100}
        casas={0}
        onChange={(v) => mudar({ reps: Math.round(v) })}
      />
      <Stepper
        rotulo="RPE"
        digitavel
        vazio={rpe === null}
        valor={rpe ?? rpeInicial(serie.rpeAlvo)}
        passo={0.5}
        min={RPE_MIN - 0.5}
        max={RPE_MAX}
        casas={1}
        detalhe={detalheRpe(rpe, serie.rpeAlvo)}
        onChange={(v) => mudar({ rpe: normalizarRpe(v) })}
      />
      <label
        htmlFor="nota-editar-serie"
        className="mt-1 text-xs font-semibold tracking-wider text-texto-2 uppercase"
      >
        Nota da série
      </label>
      <textarea
        id="nota-editar-serie"
        value={notas}
        onChange={(e) => mudar({ notas: e.target.value })}
        maxLength={500}
        rows={2}
        placeholder="Ex.: pegada mais aberta, dor no ombro…"
        className="w-full rounded-xl bg-superficie px-4 py-3 text-base placeholder:text-texto-2/70 focus:ring-1 focus:ring-ouro/60 focus:outline-none"
      />
      <div className="mt-1 flex gap-2">
        <Botao
          variante="fantasma"
          icone={IconeRemover}
          className="flex-1"
          onClick={() => setConfirmando(true)}
        >
          Excluir série
        </Botao>
        <Botao icone={IconeConfirmar} className="flex-1" onClick={() => onSalvar(valores)}>
          Salvar
        </Botao>
      </div>
    </div>
  )
}
