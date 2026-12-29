import {
  rotuloModalidade,
  type AerobicoExecutado,
  type Exercicio,
  type MetaAerobica,
  type ModalidadeAerobica,
} from '@gymbro/shared'
import { useState } from 'react'
import {
  decorridoMs,
  detalhesAerobico,
  erroDosValores,
  formatarTempoAerobico,
  textoAerobico,
  textoMeta,
  VALORES_VAZIOS,
  valoresDoAerobico,
  type CronometroAerobico,
  type ValoresAerobico,
} from '../../dados/aerobico'
import { formatarCronometro } from '../../dados/execucao'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { cx } from '../../ui/cx'
import { IconeModalidade } from '../../ui/IconeModalidade'
import {
  IconeConfirmar,
  IconeIniciar,
  IconeMenu,
  IconeNota,
  IconePausar,
  IconeRestaurar,
} from '../../ui/icones'
import { useAgora } from '../../ui/useAgora'
import { FormularioAerobico } from './FormularioAerobico'

type Props = {
  id: string
  exercicio: Exercicio
  modalidade: ModalidadeAerobica
  /** Meta e nota da ficha (ADR-0070). */
  meta: MetaAerobica | null
  notaFicha: string
  feito: AerobicoExecutado | null
  ultimo: AerobicoExecutado | undefined
  cronometro: CronometroAerobico | undefined
  aberto: boolean
  onAlternar: () => void
  onMenu: () => void
  onIniciar: () => void
  onPausar: () => void
  onZerar: () => void
  onConcluir: (valores: ValoresAerobico) => void
  onDesfazer: (feito: AerobicoExecutado) => void
}

/**
 * Card de um aeróbico na execução (ADR-0068): cronômetro ou duração digitada, os dados da modalidade e "Concluir".
 * Os valores ainda não concluídos ficam só na tela, como nas séries (ADR-0038).
 */
export function CardAerobico({
  id,
  exercicio,
  modalidade,
  meta,
  notaFicha,
  feito,
  ultimo,
  cronometro,
  aberto,
  onAlternar,
  onMenu,
  onIniciar,
  onPausar,
  onZerar,
  onConcluir,
  onDesfazer,
}: Props) {
  // `null` = nada alterado: mostra o feito ou começa vazio.
  const [rascunho, setRascunho] = useState<ValoresAerobico | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const correndo = !feito && cronometro !== undefined && cronometro.desde !== null
  const agora = useAgora(correndo)
  const decorrido = decorridoMs(cronometro, agora)
  const iniciais = feito ? valoresDoAerobico(feito) : VALORES_VAZIOS
  const valores = rascunho ?? iniciais
  // A duração digitada vale mais que a do cronômetro.
  const duracaoSegundos = valores.duracaoSegundos || (feito ? 0 : Math.floor(decorrido / 1000))

  const alvo = meta && textoMeta(modalidade, meta)

  const mudar = (m: Partial<ValoresAerobico>) => {
    setErro(null)
    setRascunho((r) => ({ ...(r ?? iniciais), ...m }))
  }
  const concluir = () => {
    const finais = { ...valores, duracaoSegundos }
    const problema = erroDosValores(finais)
    setErro(problema)
    if (problema) return
    setRascunho(null)
    onConcluir(finais)
  }

  return (
    <li className="overflow-hidden rounded-2xl bg-superficie">
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={aberto}
          onClick={onAlternar}
          className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left active:bg-superficie-alta"
        >
          <span className="flex size-10 shrink-0 items-center justify-center text-ouro">
            <IconeModalidade modalidade={modalidade} tamanho={30} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{exercicio.nome}</span>
            <span className="numeros mt-0.5 block text-sm text-texto-2">
              {feito ? (
                <>
                  <span className="font-medium text-ouro">Concluído</span> ·{' '}
                  {textoAerobico(modalidade, feito)}
                </>
              ) : decorrido > 0 ? (
                <span className={cx(correndo && 'font-medium text-ouro')}>
                  {formatarCronometro(decorrido)} · {correndo ? 'em andamento' : 'pausado'}
                </span>
              ) : (
                (alvo ?? `Aeróbico · ${rotuloModalidade[modalidade]}`)
              )}
            </span>
          </span>
        </button>
        <BotaoIcone
          icone={IconeMenu}
          rotulo={`Opções de ${exercicio.nome}`}
          fantasma
          className="mr-1"
          onClick={onMenu}
        />
      </div>

      {aberto && (
        <>
          <div className="numeros border-t border-borda px-4 py-2 text-sm text-texto-2">
            {alvo && (
              <p>
                Meta: <span className="font-medium text-ouro">{alvo}</span>
              </p>
            )}
            {notaFicha && <p className="break-words whitespace-pre-line">{notaFicha}</p>}
            {ultimo ? (
              <>
                <p>
                  Última vez:{' '}
                  <span className="text-texto">{textoAerobico(modalidade, ultimo)}</span>
                </p>
                {detalhesAerobico(ultimo) && <p>{detalhesAerobico(ultimo)}</p>}
                {ultimo.notas && (
                  <p className="mt-1 flex gap-2">
                    <IconeNota aria-hidden width={16} height={16} className="mt-0.5 shrink-0" />
                    <span className="min-w-0 break-words">{ultimo.notas}</span>
                  </p>
                )}
              </>
            ) : (
              <p>Primeira vez</p>
            )}
          </div>

          {!feito && (
            <div className="flex items-center gap-3 border-t border-borda px-4 py-3">
              <p
                role="timer"
                aria-label="Cronômetro"
                className={cx(
                  'numeros min-w-0 flex-1 text-4xl font-bold tracking-tight',
                  decorrido === 0 && 'text-texto-2',
                )}
              >
                {formatarCronometro(decorrido)}
              </p>
              {!correndo && decorrido > 0 && (
                <BotaoIcone
                  icone={IconeRestaurar}
                  rotulo="Zerar cronômetro"
                  fantasma
                  onClick={onZerar}
                />
              )}
              <Botao
                variante="secundario"
                icone={correndo ? IconePausar : IconeIniciar}
                onClick={() => {
                  if (correndo) return onPausar()
                  // O cronômetro passa a valer no lugar do que foi digitado.
                  if (rascunho) mudar({ duracaoSegundos: 0 })
                  onIniciar()
                }}
              >
                {correndo ? 'Pausar' : decorrido > 0 ? 'Retomar' : 'Iniciar'}
              </Botao>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-borda px-4 pt-3 pb-4">
            <FormularioAerobico
              // Recomeça ao concluir ou desfazer.
              key={feito?.id ?? 'pendente'}
              id={id}
              modalidade={modalidade}
              valores={valores}
              duracaoSegundos={duracaoSegundos}
              onMudar={mudar}
            />
            {erro && (
              <p role="alert" className="text-sm text-alerta">
                {erro}
              </p>
            )}
            {feito ? (
              <div className="flex gap-2">
                <Botao
                  variante="fantasma"
                  icone={IconeRestaurar}
                  className="flex-1"
                  onClick={() => {
                    // Volta a pendente com os mesmos valores.
                    setRascunho(valoresDoAerobico(feito))
                    onDesfazer(feito)
                  }}
                >
                  Desfazer
                </Botao>
                <Botao icone={IconeConfirmar} className="flex-1" onClick={concluir}>
                  Salvar
                </Botao>
              </div>
            ) : (
              <Botao icone={IconeConfirmar} larguraTotal onClick={concluir}>
                {duracaoSegundos > 0
                  ? `Concluir com ${formatarTempoAerobico(duracaoSegundos)}`
                  : 'Concluir'}
              </Botao>
            )}
          </div>
        </>
      )}
    </li>
  )
}
