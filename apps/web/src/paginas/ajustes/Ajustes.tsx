import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { banco, esquemas, type NomeTabela } from '../../dados/banco'
import { Pagina } from '../../layout/Pagina'
import { armazenamentoPersistente } from '../../pwa/armazenamento'
import { Card } from '../../ui/componentes/Card'
import {
  IconeArmazenamento,
  IconeAtualizar,
  IconeAvancar,
  IconeComponentes,
  IconeInfo,
} from '../../ui/icones'
import { VERSAO_WEB } from '../../versao'
import { SecaoSincronizacao } from './SecaoSincronizacao'

export function Ajustes() {
  const [persistente, setPersistente] = useState<boolean | null>(null)
  // Contagens ao vivo do banco local (S1.2): atualizam sozinhas a cada escrita.
  const dadosLocais = useLiveQuery(async () => {
    const tabelas = Object.keys(esquemas) as NomeTabela[]
    const contagens = await Promise.all(tabelas.map((t) => banco.table(t).count()))
    return {
      registros: contagens.reduce((a, b) => a + b, 0),
      pendentes: await banco.filaSync.count(),
    }
  })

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
          <div className="flex items-center gap-3">
            <IconeArmazenamento aria-hidden width={20} height={20} className="text-texto-2" />
            <dt className="flex-1 text-texto-2">Registros no aparelho</dt>
            <dd className="numeros">{dadosLocais?.registros ?? '…'}</dd>
          </div>
          <div className="flex items-center gap-3">
            <IconeAtualizar aria-hidden width={20} height={20} className="text-texto-2" />
            <dt className="flex-1 text-texto-2">Aguardando sincronização</dt>
            <dd className="numeros">{dadosLocais?.pendentes ?? '…'}</dd>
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
          <span className="block text-sm text-texto-2">
            Revisar visual, ícones e áreas de toque
          </span>
        </span>
        <IconeAvancar aria-hidden width={20} height={20} className="text-texto-2" />
      </Link>
    </Pagina>
  )
}
