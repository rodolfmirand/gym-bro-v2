import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { banco, esquemas, type NomeTabela } from '../../dados/banco'
import { useConfiguracoes } from '../../dados/configuracoes'
import { Pagina } from '../../layout/Pagina'
import { armazenamentoPersistente } from '../../pwa/armazenamento'
import { Card } from '../../ui/componentes/Card'
import { formatarNumero } from '../../ui/formato'
import { classeLinha, classeLista, Seta } from '../../ui/componentes/Lista'
import { IconeArmazenamento, IconeAtualizar, IconeInfo } from '../../ui/icones'
import { VERSAO_WEB } from '../../versao'
import { SecaoBackup } from './SecaoBackup'
import { SecaoSincronizacao } from './SecaoSincronizacao'

export function Ajustes() {
  const [persistente, setPersistente] = useState<boolean | null>(null)
  const config = useConfiguracoes()
  const tiposAnilha = config?.anilhas.filter((a) => a.quantidade > 0).length ?? 0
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

  const gruposComMeta = Object.keys(config?.metasSeriesSemanais ?? {}).length

  return (
    <Pagina titulo="Ajustes">
      <ul className={classeLista}>
        <li>
          <Link to="/ajustes/equipamento" className={classeLinha}>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Equipamento</span>
              <span className="block text-sm text-texto-2">
                {config
                  ? `Barra de ${formatarNumero(config.pesoBarraKg)} kg · ${tiposAnilha} ${tiposAnilha === 1 ? 'peso' : 'pesos'} de anilha`
                  : 'Barra e anilhas'}
              </span>
            </span>
            <Seta />
          </Link>
        </li>
        <li>
          <Link to="/ajustes/metas" className={classeLinha}>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Metas de volume</span>
              <span className="block text-sm text-texto-2">
                {gruposComMeta === 0
                  ? 'Sem metas'
                  : `${gruposComMeta} ${gruposComMeta === 1 ? 'grupo' : 'grupos'} com meta`}
              </span>
            </span>
            <Seta />
          </Link>
        </li>
      </ul>

      <SecaoSincronizacao />

      <SecaoBackup />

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

      <div className={classeLista}>
        <Link to="/ajustes/componentes" className={classeLinha}>
          <span className="flex-1">
            <span className="block font-semibold">Catálogo de componentes</span>
            <span className="block text-sm text-texto-2">
              Revisar visual, ícones e áreas de toque
            </span>
          </span>
          <Seta />
        </Link>
      </div>
    </Pagina>
  )
}
