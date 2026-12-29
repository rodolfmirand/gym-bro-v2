import {
  indiceSemanaAtual,
  indiceSemanaSeguinte,
  type Programa,
  type SemanaPrograma,
} from '@gymbro/shared'
import { useState } from 'react'
import { ativarPrograma, desativarPrograma } from '../../dados/programas'
import { Botao } from '../../ui/componentes/Botao'
import { Card } from '../../ui/componentes/Card'
import { Chip } from '../../ui/componentes/Chip'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { IconeTreinar } from '../../ui/icones'

type Props = {
  programa: Programa
  semanas: SemanaPrograma[]
  onErro: (mensagem: string) => void
}

/**
 * Programa ativo (S2.6, ADR-0035): ativar perguntando em que semana o usuário está, mudar a semana atual e
 * desativar. Só um programa fica ativo; ativar este desativa o outro.
 */
export function CardAtivacao({ programa, semanas, onErro }: Props) {
  const [folhaAberta, setFolhaAberta] = useState(false)
  const atual = indiceSemanaAtual(programa, semanas.length)
  const semanaAtual = semanas[atual]

  async function executar(acao: () => Promise<void>) {
    try {
      await acao()
    } catch (e) {
      onErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    }
  }

  // Com uma semana só não há o que perguntar: ativa direto.
  const ativar = () =>
    semanas.length > 1 ? setFolhaAberta(true) : void executar(() => ativarPrograma(programa.id, 0))

  return (
    <>
      {programa.ativo ? (
        <Card>
          <p className="flex items-center gap-2 font-semibold">
            <IconeTreinar aria-hidden width={20} height={20} className="text-ouro" />
            Programa ativo
          </p>
          <p className="mt-1 text-sm text-texto-2">
            Semana {atual + 1} de {semanas.length}
            {semanaAtual?.deload && ' · deload'} · o treino do dia aparece na aba Treinar.
          </p>
          <div className="mt-3 flex gap-2">
            {semanas.length > 1 && (
              <Botao variante="secundario" className="flex-1" onClick={() => setFolhaAberta(true)}>
                Mudar semana
              </Botao>
            )}
            <Botao
              variante="fantasma"
              className="flex-1"
              onClick={() => void executar(() => desativarPrograma(programa.id))}
            >
              Desativar
            </Botao>
          </div>
        </Card>
      ) : (
        <Card>
          <p className="font-semibold">Programa inativo</p>
          <p className="mt-1 text-sm text-texto-2">
            Ative para ver o treino do dia na aba Treinar. Só um programa fica ativo por vez.
          </p>
          <Botao icone={IconeTreinar} larguraTotal className="mt-3" onClick={ativar}>
            Ativar programa
          </Botao>
        </Card>
      )}

      {folhaAberta && (
        <FolhaSemana
          semanas={semanas}
          repetirDesde={programa.repetirDesde}
          inicial={programa.ativo ? atual : 0}
          confirmar={programa.ativo ? 'Salvar' : 'Ativar'}
          onFechar={() => setFolhaAberta(false)}
          onEscolher={(indice) => {
            setFolhaAberta(false)
            void executar(() => ativarPrograma(programa.id, indice))
          }}
        />
      )}
    </>
  )
}

function FolhaSemana({
  semanas,
  repetirDesde,
  inicial,
  confirmar,
  onFechar,
  onEscolher,
}: {
  semanas: SemanaPrograma[]
  repetirDesde: number
  inicial: number
  confirmar: string
  onFechar: () => void
  onEscolher: (indice: number) => void
}) {
  const [escolhida, setEscolhida] = useState(inicial)
  const proxima = indiceSemanaSeguinte(escolhida, repetirDesde, semanas.length)

  return (
    <FolhaInferior aberta onFechar={onFechar} titulo="Em que semana você está?">
      <p className="text-texto-2">
        A semana avança toda segunda-feira. Na próxima segunda começa a semana {proxima + 1}.
      </p>
      <div role="radiogroup" aria-label="Semana atual" className="flex flex-wrap gap-2">
        {semanas.map((s, i) => (
          <Chip
            key={s.id}
            role="radio"
            aria-pressed={undefined}
            aria-checked={escolhida === i}
            ativo={escolhida === i}
            onClick={() => setEscolhida(i)}
          >
            Semana {i + 1}
            {s.deload && <span className="text-xs opacity-80">deload</span>}
          </Chip>
        ))}
      </div>
      <Botao larguraTotal onClick={() => onEscolher(escolhida)}>
        {confirmar}
      </Botao>
    </FolhaInferior>
  )
}
