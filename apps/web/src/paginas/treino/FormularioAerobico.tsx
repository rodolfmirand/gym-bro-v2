import { camposDaModalidade, type Intervalos, type ModalidadeAerobica } from '@gymbro/shared'
import { useState } from 'react'
import { textoRitmo, type ValoresAerobico } from '../../dados/aerobico'
import { CampoNumerico } from '../../ui/componentes/CampoNumerico'
import { Chip } from '../../ui/componentes/Chip'
import { Stepper } from '../../ui/componentes/Stepper'

const INTERVALOS_INICIAIS: Intervalos = { tiros: 8, forteSegundos: 30, leveSegundos: 90 }
const inteiro = (v: number | null) => (v === null ? null : Math.round(v))

/**
 * Campos de um aeróbico (ADR-0068), no cartão do treino e na correção: duração, os da modalidade e o esforço; FC,
 * calorias, intervalos e nota ficam em "Mais dados".
 */
export function FormularioAerobico({
  id,
  modalidade,
  valores,
  duracaoSegundos,
  onMudar,
}: {
  /** Diferencia o campo da nota quando há mais de um formulário na tela. */
  id: string
  modalidade: ModalidadeAerobica
  valores: ValoresAerobico
  /** A duração que vai ser salva (a digitada ou a do cronômetro), para o ritmo. */
  duracaoSegundos: number
  onMudar: (mudancas: Partial<ValoresAerobico>) => void
}) {
  const campos = camposDaModalidade[modalidade]
  const [mais, setMais] = useState(
    valores.fcMedia !== null ||
      valores.fcMaxima !== null ||
      valores.calorias !== null ||
      valores.intervalos !== null ||
      valores.notas !== '',
  )
  // Na natação e no remo a distância é em metros.
  const emMetros = campos.ritmo === 'min_100m' || campos.ritmo === 'min_500m'
  const ritmo = textoRitmo(modalidade, {
    duracaoSegundos,
    distanciaMetros: valores.distanciaMetros,
  })
  const minutos = Math.floor(valores.duracaoSegundos / 60)
  const segundos = valores.duracaoSegundos % 60
  const vazia = valores.duracaoSegundos === 0
  const { intervalos } = valores

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Duração" className="grid grid-cols-2 gap-2">
        <CampoNumerico
          rotulo="Duração"
          unidade="min"
          casas={0}
          valor={vazia ? null : minutos}
          onChange={(v) => onMudar({ duracaoSegundos: Math.round((v ?? 0) * 60) + segundos })}
        />
        <CampoNumerico
          rotulo="Segundos"
          unidade="s"
          casas={0}
          placeholder={vazia ? undefined : '0'}
          valor={segundos || null}
          onChange={(v) =>
            onMudar({ duracaoSegundos: minutos * 60 + Math.min(59, Math.round(v ?? 0)) })
          }
        />
      </div>

      {campos.distancia && (
        <div>
          <CampoNumerico
            rotulo="Distância"
            unidade={emMetros ? 'm' : 'km'}
            casas={emMetros ? 0 : 3}
            valor={
              valores.distanciaMetros === null
                ? null
                : valores.distanciaMetros / (emMetros ? 1 : 1000)
            }
            onChange={(v) =>
              onMudar({ distanciaMetros: v ? Math.round(v * (emMetros ? 1 : 1000)) : null })
            }
          />
          {ritmo && (
            <p className="numeros mt-1.5 text-sm text-texto-2">
              Ritmo médio: <span className="text-texto">{ritmo}</span>
            </p>
          )}
        </div>
      )}

      {(campos.inclinacao || campos.nivel || campos.andares) && (
        <div className="grid grid-cols-2 gap-2">
          {campos.inclinacao && (
            <CampoNumerico
              rotulo="Inclinação"
              unidade="%"
              casas={1}
              valor={valores.inclinacaoPercentual}
              onChange={(v) => onMudar({ inclinacaoPercentual: v })}
            />
          )}
          {campos.nivel && (
            <CampoNumerico
              rotulo="Nível"
              casas={1}
              valor={valores.nivel}
              onChange={(v) => onMudar({ nivel: v })}
            />
          )}
          {campos.andares && (
            <CampoNumerico
              rotulo="Andares"
              casas={0}
              valor={valores.andares}
              onChange={(v) => onMudar({ andares: inteiro(v) })}
            />
          )}
        </div>
      )}

      {/* Começa vazio; o primeiro toque vai a 5, e abaixo de 1 volta a vazio. */}
      <Stepper
        rotulo="Esforço (1 a 10)"
        digitavel
        vazio={valores.esforco === null}
        valor={valores.esforco ?? 5}
        min={0}
        max={10}
        casas={0}
        onChange={(v) => onMudar({ esforco: Math.round(v) || null })}
      />

      {!mais ? (
        <button
          type="button"
          onClick={() => setMais(true)}
          className="flex min-h-11 items-center self-start rounded-xl px-1 text-sm font-semibold text-ouro active:bg-superficie-alta"
        >
          Mais dados: intervalos, FC, calorias e nota
        </button>
      ) : (
        <>
          <Chip
            ativo={intervalos !== null}
            className="self-start"
            onClick={() => onMudar({ intervalos: intervalos ? null : INTERVALOS_INICIAIS })}
          >
            Intervalado
          </Chip>
          {intervalos && (
            <div className="grid grid-cols-3 gap-2">
              <CampoNumerico
                rotulo="Tiros"
                casas={0}
                valor={intervalos.tiros}
                onChange={(v) => onMudar({ intervalos: { ...intervalos, tiros: inteiro(v) ?? 0 } })}
              />
              <CampoNumerico
                rotulo="Forte"
                unidade="s"
                casas={0}
                valor={intervalos.forteSegundos}
                onChange={(v) =>
                  onMudar({ intervalos: { ...intervalos, forteSegundos: inteiro(v) ?? 0 } })
                }
              />
              <CampoNumerico
                rotulo="Leve"
                unidade="s"
                casas={0}
                valor={intervalos.leveSegundos}
                onChange={(v) =>
                  onMudar({ intervalos: { ...intervalos, leveSegundos: inteiro(v) ?? 0 } })
                }
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <CampoNumerico
              rotulo="FC média"
              unidade="bpm"
              casas={0}
              valor={valores.fcMedia}
              onChange={(v) => onMudar({ fcMedia: inteiro(v) })}
            />
            <CampoNumerico
              rotulo="FC máxima"
              unidade="bpm"
              casas={0}
              valor={valores.fcMaxima}
              onChange={(v) => onMudar({ fcMaxima: inteiro(v) })}
            />
          </div>
          <CampoNumerico
            rotulo="Calorias do aparelho"
            unidade="kcal"
            casas={0}
            valor={valores.calorias}
            onChange={(v) => onMudar({ calorias: inteiro(v) })}
          />
          <label htmlFor={`nota-aerobico-${id}`} className="flex flex-col gap-1.5">
            <span className="text-sm text-texto-2">Nota</span>
            <textarea
              id={`nota-aerobico-${id}`}
              value={valores.notas}
              onChange={(e) => onMudar({ notas: e.target.value })}
              maxLength={500}
              rows={2}
              placeholder="Ex.: vento contra, joelho incomodou…"
              className="w-full rounded-xl bg-superficie-alta px-4 py-3 text-base placeholder:text-texto-2/70 focus:ring-1 focus:ring-ouro/60 focus:outline-none"
            />
          </label>
        </>
      )}
    </div>
  )
}
