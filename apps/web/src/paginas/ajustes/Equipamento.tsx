import { configuracoesPadrao, type Anilha } from '@gymbro/shared'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ordenarAnilhas, salvarConfiguracoes, useConfiguracoes } from '../../dados/configuracoes'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { CampoNumerico } from '../../ui/componentes/CampoNumerico'
import { Card } from '../../ui/componentes/Card'
import { Stepper } from '../../ui/componentes/Stepper'
import { formatarNumero } from '../../ui/formato'
import { IconeMais, IconeMenos, IconeRemover, IconeRestaurar, IconeVoltar } from '../../ui/icones'

const MAX_TIPOS_ANILHA = 20

/**
 * Equipamento da academia (S1.6, ADR-0007): peso da barra e anilhas disponíveis, usados pela calculadora de
 * anilhas e para arredondar sugestões de carga. Tudo salva na hora.
 */
export function Equipamento() {
  const navegar = useNavigate()
  const local = useLocation()
  const config = useConfiguracoes()
  const [novoPeso, setNovoPeso] = useState<number | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  const voltar = () => (local.key === 'default' ? navegar('/ajustes') : navegar(-1))

  if (!config) return null
  const anilhas = ordenarAnilhas(config.anilhas)

  const salvarAnilhas = (novas: Anilha[]) => salvarConfiguracoes({ anilhas: ordenarAnilhas(novas) })

  function mudarQuantidade(pesoKg: number, delta: number) {
    void salvarAnilhas(
      anilhas.map((a) =>
        a.pesoKg === pesoKg
          ? { ...a, quantidade: Math.min(40, Math.max(0, a.quantidade + delta)) }
          : a,
      ),
    )
  }

  function adicionar(evento: FormEvent) {
    evento.preventDefault()
    if (novoPeso === null || novoPeso <= 0 || novoPeso > 50) {
      setErro('Informe um peso entre 0 e 50 kg.')
      return
    }
    const peso = Math.round(novoPeso * 100) / 100
    if (anilhas.some((a) => a.pesoKg === peso)) {
      setErro(`Já existe a anilha de ${formatarNumero(peso)} kg.`)
      return
    }
    if (anilhas.length >= MAX_TIPOS_ANILHA) {
      setErro(`Dá para cadastrar até ${MAX_TIPOS_ANILHA} pesos de anilha.`)
      return
    }
    setErro(null)
    setNovoPeso(null)
    // Começa com um par: anilha de barra é usada dos dois lados.
    void salvarAnilhas([...anilhas, { pesoKg: peso, quantidade: 2 }])
  }

  const ehPadrao =
    config.pesoBarraKg === configuracoesPadrao.pesoBarraKg &&
    JSON.stringify(anilhas) === JSON.stringify(ordenarAnilhas(configuracoesPadrao.anilhas))

  return (
    <Pagina
      titulo="Equipamento"
      voltar={<BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />}
    >
      <p className="-mt-2 text-texto-2">
        Usado na calculadora de anilhas e para arredondar as cargas sugeridas.
      </p>

      <Card titulo="Barra">
        <Stepper
          rotulo="Peso da barra"
          valor={config.pesoBarraKg}
          onChange={(v) => void salvarConfiguracoes({ pesoBarraKg: v })}
          passo={2.5}
          min={0}
          max={50}
          unidade="kg"
        />
      </Card>

      <Card titulo="Anilhas">
        <p className="mb-3 text-sm text-texto-2">
          Quantas anilhas de cada peso a academia tem, contando os dois lados da barra.
        </p>
        {anilhas.length === 0 ? (
          <p className="py-4 text-center text-texto-2">Nenhuma anilha cadastrada.</p>
        ) : (
          <ul className="-mx-4 divide-y divide-borda border-y border-borda">
            {anilhas.map((a) => {
              const peso = formatarNumero(a.pesoKg)
              return (
                <li key={a.pesoKg} className="flex min-h-16 items-center gap-2 px-4 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="numeros text-lg font-semibold">{peso} kg</p>
                    <p className="text-sm text-texto-2">
                      {a.quantidade === 0
                        ? 'Indisponível'
                        : a.quantidade === 1
                          ? '1 anilha'
                          : `${Math.floor(a.quantidade / 2)} de cada lado${a.quantidade % 2 ? ' e 1 sobrando' : ''}`}
                    </p>
                  </div>
                  <div
                    role="group"
                    aria-label={`Quantidade de anilhas de ${peso} kg`}
                    className="flex items-center gap-1"
                  >
                    <button
                      type="button"
                      aria-label={`Menos uma anilha de ${peso} kg`}
                      disabled={a.quantidade === 0}
                      onClick={() => mudarQuantidade(a.pesoKg, -1)}
                      className="flex size-12 items-center justify-center rounded-xl bg-superficie-alta active:bg-borda disabled:opacity-30"
                    >
                      <IconeMenos aria-hidden width={20} height={20} />
                    </button>
                    <output
                      aria-live="polite"
                      className="numeros w-10 text-center text-xl font-bold"
                    >
                      {a.quantidade}
                    </output>
                    <button
                      type="button"
                      aria-label={`Mais uma anilha de ${peso} kg`}
                      disabled={a.quantidade >= 40}
                      onClick={() => mudarQuantidade(a.pesoKg, 1)}
                      className="flex size-12 items-center justify-center rounded-xl bg-superficie-alta active:bg-borda disabled:opacity-30"
                    >
                      <IconeMais aria-hidden width={20} height={20} />
                    </button>
                  </div>
                  <BotaoIcone
                    icone={IconeRemover}
                    rotulo={`Remover anilha de ${peso} kg`}
                    onClick={() => void salvarAnilhas(anilhas.filter((x) => x.pesoKg !== a.pesoKg))}
                    className="bg-transparent text-texto-2"
                  />
                </li>
              )
            })}
          </ul>
        )}

        <form onSubmit={adicionar} noValidate className="mt-4 flex items-end gap-2">
          <div className="flex-1">
            <CampoNumerico
              rotulo="Novo peso de anilha"
              valor={novoPeso}
              onChange={(v) => {
                setNovoPeso(v)
                setErro(null)
              }}
              unidade="kg"
              placeholder="Ex.: 0,5"
            />
          </div>
          <Botao type="submit" variante="secundario" icone={IconeMais}>
            Adicionar
          </Botao>
        </form>
        {erro && (
          <p role="alert" className="mt-2 text-sm text-alerta">
            {erro}
          </p>
        )}
      </Card>

      {!ehPadrao && (
        <Botao
          variante="fantasma"
          icone={IconeRestaurar}
          larguraTotal
          onClick={() =>
            void salvarConfiguracoes({
              pesoBarraKg: configuracoesPadrao.pesoBarraKg,
              anilhas: configuracoesPadrao.anilhas,
            })
          }
        >
          Voltar ao padrão (barra de 20 kg)
        </Botao>
      )}
    </Pagina>
  )
}
