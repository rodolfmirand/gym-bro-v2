import { useState, type ComponentType, type SVGProps } from 'react'
import { useNavigate } from 'react-router'
import { Pagina } from '../../layout/Pagina'
import { Botao } from '../../ui/componentes/Botao'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { CampoNumerico } from '../../ui/componentes/CampoNumerico'
import { Card } from '../../ui/componentes/Card'
import { FolhaInferior } from '../../ui/componentes/FolhaInferior'
import { Stepper } from '../../ui/componentes/Stepper'
import * as icones from '../../ui/icones'

const cores = [
  ['fundo', 'bg-fundo'],
  ['superficie', 'bg-superficie'],
  ['superficie-alta', 'bg-superficie-alta'],
  ['borda', 'bg-borda'],
  ['ouro', 'bg-ouro'],
  ['texto', 'bg-texto'],
  ['texto-2', 'bg-texto-2'],
  ['alerta', 'bg-alerta'],
  ['sucesso', 'bg-sucesso'],
] as const

/** S0.3 — página interna para revisar tema, ícones e componentes no celular. */
export function CatalogoComponentes() {
  const navegar = useNavigate()
  const [carga, setCarga] = useState(100)
  const [reps, setReps] = useState(5)
  const [campo, setCampo] = useState<number | null>(82.5)
  const [folhaAberta, setFolhaAberta] = useState(false)

  return (
    <Pagina
      titulo="Componentes"
      voltar={
        <BotaoIcone
          icone={icones.IconeVoltar}
          rotulo="Voltar"
          fantasma
          onClick={() => navegar(-1)}
        />
      }
    >
      <Card titulo="Cores">
        <ul className="grid grid-cols-3 gap-3">
          {cores.map(([nome, classe]) => (
            <li key={nome} className="flex flex-col items-center gap-1.5 text-xs text-texto-2">
              <span className={`size-12 rounded-xl border border-borda ${classe}`} />
              {nome}
            </li>
          ))}
        </ul>
      </Card>

      <Card titulo="Botões">
        <div className="flex flex-col gap-3">
          <Botao icone={icones.IconeConfirmar} larguraTotal>
            Concluir série
          </Botao>
          <Botao variante="secundario" larguraTotal>
            Secundário
          </Botao>
          <div className="flex flex-wrap gap-3">
            <Botao variante="perigo">Excluir</Botao>
            <Botao variante="fantasma">Fantasma</Botao>
            <Botao disabled>Desativado</Botao>
          </div>
          <div className="flex gap-3">
            <BotaoIcone icone={icones.IconeMais} rotulo="Adicionar" destaque />
            <BotaoIcone icone={icones.IconeTimer} rotulo="Timer" />
            <BotaoIcone icone={icones.IconeFechar} rotulo="Fechar" />
          </div>
        </div>
      </Card>

      <Card titulo="Entrada de carga e reps">
        <div className="flex flex-col gap-4">
          <Stepper rotulo="Carga" valor={carga} onChange={setCarga} passo={2.5} unidade="kg" />
          <Stepper rotulo="Repetições" valor={reps} onChange={setReps} min={1} max={100} />
          <CampoNumerico rotulo="Carga digitada" valor={campo} onChange={setCampo} unidade="kg" />
        </div>
      </Card>

      <Card titulo="Folha inferior">
        <Botao variante="secundario" larguraTotal onClick={() => setFolhaAberta(true)}>
          Abrir folha
        </Botao>
        <FolhaInferior
          aberta={folhaAberta}
          onFechar={() => setFolhaAberta(false)}
          titulo="Calculadora de anilhas"
        >
          <p className="text-texto-2">Conteúdo da folha. Toque fora, use Esc ou o X para fechar.</p>
          <Botao larguraTotal onClick={() => setFolhaAberta(false)}>
            Entendi
          </Botao>
        </FolhaInferior>
      </Card>

      <Card titulo={`Ícones (${Object.keys(icones).length})`}>
        <ul className="grid grid-cols-4 gap-2">
          {Object.entries(icones).map(([nome, Icone]) => {
            const I = Icone as ComponentType<SVGProps<SVGSVGElement>>
            const ativo = nome.endsWith('Ativo') || nome.endsWith('Concluida')
            return (
              <li
                key={nome}
                className="flex flex-col items-center gap-1 rounded-xl bg-superficie-alta p-2 text-center text-[10px] leading-tight text-texto-2"
              >
                <I
                  aria-hidden
                  width={24}
                  height={24}
                  className={ativo ? 'text-ouro' : 'text-texto'}
                />
                <span className="break-all">{nome.replace(/^Icone/, '')}</span>
              </li>
            )
          })}
        </ul>
      </Card>
    </Pagina>
  )
}
