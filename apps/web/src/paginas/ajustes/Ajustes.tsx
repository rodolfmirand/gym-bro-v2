import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Pagina } from '../../layout/Pagina'
import { armazenamentoPersistente } from '../../pwa/armazenamento'
import { Card } from '../../ui/componentes/Card'
import { IconeArmazenamento, IconeAvancar, IconeComponentes, IconeInfo } from '../../ui/icones'
import { VERSAO_WEB } from '../../versao'
import { SecaoSincronizacao } from './SecaoSincronizacao'

export function Ajustes() {
  const [persistente, setPersistente] = useState<boolean | null>(null)

  useEffect(() => {
    void armazenamentoPersistente().then(setPersistente)
  }, [])

  return (
    <Pagina titulo="Ajustes">
      <SecaoSincronizacao />

      <Card titulo="Aplicativo">
        <dl className="flex flex-col gap-3 text-sm">
          <div className="flex items-center gap-3">
            <IconeInfo aria-hidden width={20} height={20} className="text-texto-2" />
            <dt className="flex-1 text-texto-2">Versão</dt>
            <dd className="numeros">{VERSAO_WEB}</dd>
          </div>
          <div className="flex items-center gap-3">
            <IconeArmazenamento aria-hidden width={20} height={20} className="text-texto-2" />
            <dt className="flex-1 text-texto-2">Dados protegidos contra limpeza</dt>
            <dd>{persistente === null ? 'Não suportado' : persistente ? 'Sim' : 'Não'}</dd>
          </div>
        </dl>
      </Card>

      <Link
        to="/ajustes/componentes"
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-borda bg-superficie px-4 active:bg-superficie-alta"
      >
        <IconeComponentes aria-hidden width={24} height={24} className="text-ouro" />
        <span className="flex-1">
          <span className="block font-semibold">Catálogo de componentes</span>
          <span className="block text-sm text-texto-2">Revisar visual, ícones e áreas de toque</span>
        </span>
        <IconeAvancar aria-hidden width={20} height={20} className="text-texto-2" />
      </Link>
    </Pagina>
  )
}
