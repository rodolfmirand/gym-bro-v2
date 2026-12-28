import { useState } from 'react'
import { baixarBackup } from '../../dados/backup'
import { Botao } from '../../ui/componentes/Botao'
import { Card } from '../../ui/componentes/Card'
import { formatarNumero } from '../../ui/formato'
import { IconeAviso, IconeConfirmar, IconeExportar } from '../../ui/icones'

type Estado =
  | { tipo: 'ocioso' }
  | { tipo: 'exportando' }
  | { tipo: 'feito'; registros: number }
  | { tipo: 'erro' }

/** S6.4 — backup manual em JSON (ADR-0053): baixa uma cópia de todos os dados do aparelho. */
export function SecaoBackup() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'ocioso' })

  async function exportar() {
    setEstado({ tipo: 'exportando' })
    try {
      setEstado({ tipo: 'feito', registros: await baixarBackup() })
    } catch (e) {
      console.error('[backup] falhou', e)
      setEstado({ tipo: 'erro' })
    }
  }

  return (
    <Card titulo="Backup">
      <p className="mb-4 text-sm text-texto-2">
        Seus dados ficam só neste aparelho. Baixe uma cópia num arquivo JSON de vez em quando e
        guarde num lugar seguro, como o Google Drive.
      </p>
      {estado.tipo === 'feito' && (
        <p role="status" className="mb-3 flex items-start gap-2 text-sm text-sucesso">
          <IconeConfirmar aria-hidden width={20} height={20} className="mt-px shrink-0" />
          Arquivo baixado com {formatarNumero(estado.registros, 0)} registros.
        </p>
      )}
      {estado.tipo === 'erro' && (
        <p role="status" className="mb-3 flex items-start gap-2 text-sm text-alerta">
          <IconeAviso aria-hidden width={20} height={20} className="mt-px shrink-0" />
          Não foi possível gerar o arquivo. Tente de novo.
        </p>
      )}
      <Botao
        variante="secundario"
        icone={IconeExportar}
        larguraTotal
        disabled={estado.tipo === 'exportando'}
        onClick={() => void exportar()}
      >
        {estado.tipo === 'exportando' ? 'Exportando…' : 'Exportar dados'}
      </Botao>
    </Card>
  )
}
