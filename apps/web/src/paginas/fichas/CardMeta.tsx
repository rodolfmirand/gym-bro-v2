import { camposDaModalidade, type MetaAerobica, type ModalidadeAerobica } from '@gymbro/shared'
import { useState } from 'react'
import { CampoNumerico } from '../../ui/componentes/CampoNumerico'
import { Card } from '../../ui/componentes/Card'
import { Stepper } from '../../ui/componentes/Stepper'
import { CampoDistancia, CamposIntervalos } from '../treino/CamposAerobico'

const entre = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Põe cada número dentro do que o modelo aceita. */
const dentroDosLimites = (m: MetaAerobica): MetaAerobica => ({
  duracaoSegundos: m.duracaoSegundos === null ? null : entre(m.duracaoSegundos, 1, 86_400),
  distanciaMetros: m.distanciaMetros === null ? null : entre(m.distanciaMetros, 1, 1_000_000),
  esforco: m.esforco === null ? null : entre(m.esforco, 1, 10),
  intervalos: m.intervalos && {
    tiros: entre(m.intervalos.tiros, 1, 100),
    forteSegundos: entre(m.intervalos.forteSegundos, 1, 3600),
    leveSegundos: entre(m.intervalos.leveSegundos, 0, 3600),
  },
})

/** Meta de um aeróbico da ficha (ADR-0070): tudo opcional, salvo na hora. */
export function CardMeta({
  modalidade,
  inicial,
  onSalvar,
}: {
  modalidade: ModalidadeAerobica
  inicial: MetaAerobica
  onSalvar: (meta: MetaAerobica) => void
}) {
  // O que está digitado, mesmo fora dos limites; no banco vai o valor ajustado.
  const [meta, setMeta] = useState(inicial)
  const mudar = (m: Partial<MetaAerobica>) => {
    const nova = { ...meta, ...m }
    setMeta(nova)
    onSalvar(dentroDosLimites(nova))
  }

  return (
    <Card titulo="Meta">
      <div className="flex flex-col gap-3">
        <CampoNumerico
          rotulo="Duração"
          unidade="min"
          casas={1}
          valor={meta.duracaoSegundos === null ? null : meta.duracaoSegundos / 60}
          onChange={(v) => mudar({ duracaoSegundos: v ? Math.round(v * 60) : null })}
        />
        {camposDaModalidade[modalidade].distancia && (
          <CampoDistancia
            modalidade={modalidade}
            metros={meta.distanciaMetros}
            onChange={(distanciaMetros) => mudar({ distanciaMetros })}
          />
        )}
        <Stepper
          rotulo="Esforço (1 a 10)"
          digitavel
          vazio={meta.esforco === null}
          valor={meta.esforco ?? 5}
          min={0}
          max={10}
          casas={0}
          onChange={(v) => mudar({ esforco: Math.round(v) || null })}
        />
        <CamposIntervalos
          intervalos={meta.intervalos}
          onChange={(intervalos) => mudar({ intervalos })}
        />
        <p className="text-sm text-texto-2">
          Preencha só o que quiser seguir; o resto fica livre no treino.
        </p>
      </div>
    </Card>
  )
}
