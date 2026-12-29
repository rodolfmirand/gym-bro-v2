import { camposDaModalidade, type Intervalos, type ModalidadeAerobica } from '@gymbro/shared'
import { CampoNumerico } from '../../ui/componentes/CampoNumerico'
import { Chip } from '../../ui/componentes/Chip'

const INTERVALOS_INICIAIS: Intervalos = { tiros: 8, forteSegundos: 30, leveSegundos: 90 }

/** Distância em km; na natação e no remo, em metros. */
export function CampoDistancia({
  modalidade,
  metros,
  onChange,
}: {
  modalidade: ModalidadeAerobica
  metros: number | null
  onChange: (metros: number | null) => void
}) {
  const { ritmo } = camposDaModalidade[modalidade]
  const emMetros = ritmo === 'min_100m' || ritmo === 'min_500m'
  const fator = emMetros ? 1 : 1000
  return (
    <CampoNumerico
      rotulo="Distância"
      unidade={emMetros ? 'm' : 'km'}
      casas={emMetros ? 0 : 3}
      valor={metros === null ? null : metros / fator}
      onChange={(v) => onChange(v ? Math.round(v * fator) : null)}
    />
  )
}

/** "Intervalado" e, ligado, os tiros com o tempo forte e o leve. */
export function CamposIntervalos({
  intervalos,
  onChange,
}: {
  intervalos: Intervalos | null
  onChange: (intervalos: Intervalos | null) => void
}) {
  const campo = (rotulo: string, chave: keyof Intervalos, unidade?: string) =>
    intervalos && (
      <CampoNumerico
        rotulo={rotulo}
        unidade={unidade}
        casas={0}
        valor={intervalos[chave]}
        onChange={(v) => onChange({ ...intervalos, [chave]: Math.round(v ?? 0) })}
      />
    )
  return (
    <>
      <Chip
        ativo={intervalos !== null}
        className="self-start"
        onClick={() => onChange(intervalos ? null : INTERVALOS_INICIAIS)}
      >
        Intervalado
      </Chip>
      {intervalos && (
        <div className="grid grid-cols-3 gap-2">
          {campo('Tiros', 'tiros')}
          {campo('Forte', 'forteSegundos', 's')}
          {campo('Leve', 'leveSegundos', 's')}
        </div>
      )}
    </>
  )
}
