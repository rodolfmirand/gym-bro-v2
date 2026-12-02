import { useState, type FormEvent } from 'react'
import { lerChaveSync, salvarChaveSync, testarConexao, type ResultadoTeste } from '../../sync/chave'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Card } from '../../ui/componentes/Card'
import { cx } from '../../ui/cx'
import {
  IconeAviso,
  IconeChave,
  IconeMostrar,
  IconeOcultar,
  IconeOffline,
  IconeSincronizado,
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

/** S0.8 — chave de sincronização deste dispositivo (ADR-0006). */
export function SecaoSincronizacao() {
  const [chave, setChave] = useState(() => lerChaveSync() ?? '')
  const [visivel, setVisivel] = useState(false)
  const [estado, setEstado] = useState<Estado>({ tipo: 'ocioso' })
  const salva = lerChaveSync()

  async function salvarETestar(e: FormEvent) {
    e.preventDefault()
    const limpa = chave.trim()
    if (!limpa) return
    salvarChaveSync(limpa)
    setEstado({ tipo: 'testando' })
    setEstado({ tipo: 'resultado', resultado: await testarConexao(limpa) })
  }

  function remover() {
    salvarChaveSync(null)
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
      <form onSubmit={salvarETestar} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-texto-2">Chave de sincronização</span>
          <span className="flex items-center gap-2">
            <span className="flex min-h-12 flex-1 items-center gap-2 rounded-xl border border-borda bg-superficie-alta px-3 focus-within:border-ouro">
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
            <Botao variante="perigo" onClick={remover}>
              Remover
            </Botao>
          )}
        </div>
      </form>
    </Card>
  )
}
