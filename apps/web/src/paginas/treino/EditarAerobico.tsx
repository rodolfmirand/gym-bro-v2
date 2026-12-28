import type { AerobicoExecutado, ModalidadeAerobica } from '@gymbro/shared'
import { useState } from 'react'
import { erroDosValores, valoresDoAerobico, type ValoresAerobico } from '../../dados/aerobico'
import { Botao } from '../../ui/componentes/Botao'
import { IconeConfirmar, IconeRemover } from '../../ui/icones'
import { FormularioAerobico } from './FormularioAerobico'

/** Conteúdo da folha de correção de um aeróbico já feito (ADR-0068), como em `EditarSerie`. */
export function EditarAerobico({
  aerobico,
  modalidade,
  onSalvar,
  onExcluir,
}: {
  aerobico: AerobicoExecutado
  modalidade: ModalidadeAerobica
  onSalvar: (valores: ValoresAerobico) => void
  onExcluir: () => void
}) {
  const [valores, setValores] = useState(() => valoresDoAerobico(aerobico))
  const [erro, setErro] = useState<string | null>(null)
  const [confirmando, setConfirmando] = useState(false)

  if (confirmando)
    return (
      <div className="flex flex-col gap-4">
        <p className="text-texto-2">
          O aeróbico sai do treino, e os números se recalculam. Não dá para desfazer.
        </p>
        <div className="flex flex-col gap-2">
          <Botao variante="perigo" icone={IconeRemover} larguraTotal onClick={onExcluir}>
            Excluir aeróbico
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={() => setConfirmando(false)}>
            Cancelar
          </Botao>
        </div>
      </div>
    )

  return (
    <div className="flex flex-col gap-3">
      <FormularioAerobico
        id={aerobico.id}
        modalidade={modalidade}
        valores={valores}
        duracaoSegundos={valores.duracaoSegundos}
        onMudar={(m) => {
          setErro(null)
          setValores((v) => ({ ...v, ...m }))
        }}
      />
      {erro && (
        <p role="alert" className="text-sm text-alerta">
          {erro}
        </p>
      )}
      <div className="flex gap-2">
        <Botao
          variante="fantasma"
          icone={IconeRemover}
          className="flex-1"
          onClick={() => setConfirmando(true)}
        >
          Excluir
        </Botao>
        <Botao
          icone={IconeConfirmar}
          className="flex-1"
          onClick={() => {
            const problema = erroDosValores(valores)
            setErro(problema)
            if (!problema) onSalvar(valores)
          }}
        >
          Salvar
        </Botao>
      </div>
    </div>
  )
}
