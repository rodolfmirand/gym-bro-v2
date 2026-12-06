import { useState, type FormEvent } from 'react'
import { apresentar, textoUltimaSync } from '../../sync/apresentacao'
import { lerChaveSync, salvarChaveSync, testarConexao, type ResultadoTeste } from '../../sync/chave'
import { chaveMudou, sincronizar, useStatusSync } from '../../sync/sincronizar'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { cx } from '../../ui/cx'
import {
  IconeAviso,
  IconeChave,
  IconeMostrar,
  IconeOcultar,
  IconeOffline,
  IconeSincronizado,
  IconeSincronizando,
} from '../../ui/icones'

type Estado =
  { tipo: 'ocioso' } | { tipo: 'testando' } | { tipo: 'resultado'; resultado: ResultadoTeste }

const mensagens: Record<ResultadoTeste['estado'], { texto: string; ok: boolean }> = {
  conectado: { texto: 'Conectado. A sincronização vai usar esta chave.', ok: true },
  chave_invalida: { texto: 'Chave inválida. Confira e tente de novo.', ok: false },
  servidor_sem_chave: { texto: 'O servidor ainda não tem uma chave configurada.', ok: false },
  sem_conexao: {
    texto: 'Sem conexão com o servidor. A chave foi salva e será testada depois.',
    ok: false,
  },
  erro: { texto: 'Não foi possível testar a chave.', ok: false },
}

/** Estado do sync com a chave salva (S5.3, ADR-0050): o texto, o último sync e o botão manual. */
function EstadoSync() {
  const resumo = useStatusSync()
  const a = apresentar(resumo)
  if (!a) return null
  const Icone = a.icone
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-xl bg-superficie-alta p-3">
      <div role="status" className="flex items-start gap-2">
        <Icone
          aria-hidden
          width={20}
          height={20}
          className={cx(
            'mt-px shrink-0',
            a.alerta ? 'text-alerta' : 'text-texto-2',
            a.girando && 'motion-safe:animate-spin',
          )}
        />
        <span className="min-w-0 flex-1 text-sm">
          <span className={cx('block', a.alerta && 'text-alerta')}>{a.texto}</span>
          <span className="block text-texto-2">
            {resumo.ultimaSync
              ? `Última sincronização: ${textoUltimaSync(resumo.ultimaSync)}`
              : 'Ainda não sincronizou neste aparelho'}
          </span>
        </span>
      </div>
      <Botao
        variante="secundario"
        icone={IconeSincronizando}
        disabled={resumo.estado === 'sincronizando'}
        onClick={() => void sincronizar()}
      >
        Sincronizar agora
      </Botao>
    </div>
  )
}

/** S0.8 — chave de sincronização deste dispositivo (ADR-0006); S5.3 — estado do sync (ADR-0050). */
export function SecaoSincronizacao() {
  const [chave, setChave] = useState(() => lerChaveSync() ?? '')
  const [visivel, setVisivel] = useState(false)
  const [estado, setEstado] = useState<Estado>({ tipo: 'ocioso' })
  const [confirmarRemocao, setConfirmarRemocao] = useState(false)
  const salva = lerChaveSync()

  async function salvarETestar(e: FormEvent) {
    e.preventDefault()
    const limpa = chave.trim()
    if (!limpa) return
    salvarChaveSync(limpa)
    setEstado({ tipo: 'testando' })
    const resultado = await testarConexao(limpa)
    setEstado({ tipo: 'resultado', resultado })
    // Chave salva: sincroniza na hora (ADR-0050); sem conexão, fica para o próximo gatilho.
    chaveMudou()
  }

  function remover() {
    setConfirmarRemocao(false)
    salvarChaveSync(null)
    chaveMudou()
    setChave('')
    setEstado({ tipo: 'ocioso' })
  }

  const resultado = estado.tipo === 'resultado' ? estado.resultado : null
  const msg = resultado ? mensagens[resultado.estado] : null
  const IconeResultado = !msg
    ? null
    : msg.ok
      ? IconeSincronizado
      : resultado?.estado === 'sem_conexao'
        ? IconeOffline
        : IconeAviso

  return (
    <Card titulo="Sincronização">
      <p className="mb-4 text-sm text-texto-2">
        Sem a chave, seus dados ficam só neste aparelho. Com ela, o app sincroniza com o servidor.
      </p>
      {salva && <EstadoSync />}
      <form onSubmit={salvarETestar} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-texto-2">Chave de sincronização</span>
          <span className="flex items-center gap-2">
            <span className="flex min-h-12 flex-1 items-center gap-2 rounded-xl bg-superficie-alta px-3 focus-within:ring-1 focus-within:ring-ouro/60">
              <IconeChave aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
              <input
                type={visivel ? 'text' : 'password'}
                value={chave}
                onChange={(e) => {
                  setChave(e.target.value)
                  setEstado({ tipo: 'ocioso' })
                }}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="w-full bg-transparent text-texto outline-none"
              />
            </span>
            <BotaoIcone
              icone={visivel ? IconeOcultar : IconeMostrar}
              rotulo={visivel ? 'Ocultar chave' : 'Mostrar chave'}
              onClick={() => setVisivel((v) => !v)}
            />
          </span>
        </label>

        {msg && IconeResultado && (
          <p
            role="status"
            className={cx(
              'flex items-start gap-2 text-sm',
              msg.ok ? 'text-sucesso' : 'text-alerta',
            )}
          >
            <IconeResultado aria-hidden width={20} height={20} className="mt-px shrink-0" />
            <span>
              {msg.texto}
              {resultado?.estado === 'erro' && ` (${resultado.detalhe})`}
            </span>
          </p>
        )}

        <div className="flex gap-2">
          <Botao type="submit" larguraTotal disabled={!chave.trim() || estado.tipo === 'testando'}>
            {estado.tipo === 'testando' ? 'Testando…' : 'Salvar e testar'}
          </Botao>
          {salva && (
            <Botao variante="perigo" onClick={() => setConfirmarRemocao(true)}>
              Remover
            </Botao>
          )}
        </div>
      </form>

      <FolhaInferior
        aberta={confirmarRemocao}
        onFechar={() => setConfirmarRemocao(false)}
        titulo="Remover a chave?"
      >
        <p className="text-texto-2">
          Este aparelho para de sincronizar. Os dados dele continuam aqui, mas para voltar a
          sincronizar você vai precisar colar a chave de novo.
        </p>
        <div className="flex flex-col gap-2">
          <Botao variante="perigo" larguraTotal onClick={remover}>
            Remover
          </Botao>
          <Botao variante="fantasma" larguraTotal onClick={() => setConfirmarRemocao(false)}>
            Cancelar
          </Botao>
        </div>
      </FolhaInferior>
    </Card>
  )
}
