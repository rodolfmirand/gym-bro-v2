import type { Montagem } from '../../dados/anilhas'
import { Botao } from '../../ui/componentes/Botao'
import { formatarNumero } from '../../ui/formato'
import { IconeAnilhas, IconeAvancar } from '../../ui/icones'

const kg = (n: number) => `${formatarNumero(n)} kg`

/** "20 + 10 + 2,5", "Só a barra" ou, com a carga abaixo do peso da barra, "Abaixo da barra". */
function textoLado(m: Montagem): string {
  if (m.porLado.length > 0) return m.porLado.map((p) => formatarNumero(p)).join(' + ')
  return m.exata || m.abaixo !== null ? 'Só a barra' : 'Abaixo da barra'
}

/**
 * Linha abaixo do stepper de carga (ADR-0041): as anilhas de cada lado, sem toque nenhum. Tocar abre a folha com
 * o desenho da barra.
 */
export function LinhaAnilhas({ montagem, onAbrir }: { montagem: Montagem; onAbrir: () => void }) {
  return (
    <button
      type="button"
      onClick={onAbrir}
      className="-mt-1 flex min-h-11 items-center gap-2 rounded-xl px-1 text-left text-sm active:bg-superficie-alta"
    >
      <IconeAnilhas aria-hidden width={18} height={18} className="shrink-0 text-ouro" />
      <span className="numeros min-w-0 flex-1">
        {montagem.porLado.length > 0 && <span className="text-texto-2">Por lado: </span>}
        <span className="font-semibold">{textoLado(montagem)}</span>
        {!montagem.exata && <span className="text-alerta"> · não fecha</span>}
      </span>
      <IconeAvancar aria-hidden width={16} height={16} className="shrink-0 text-texto-2" />
    </button>
  )
}

/** Conteúdo da folha "Anilhas": desenho de um lado da barra, lista, barra e total, e as cargas possíveis. */
export function DetalheAnilhas({
  cargaKg,
  barraKg,
  montagem,
  onUsar,
}: {
  cargaKg: number
  barraKg: number
  montagem: Montagem
  onUsar: (cargaKg: number) => void
}) {
  const montada = barraKg + 2 * montagem.porLado.reduce((s, p) => s + p, 0)
  return (
    <div className="flex flex-col gap-4">
      <DesenhoBarra porLado={montagem.porLado} />
      <dl className="numeros grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-texto-2">Por lado</dt>
        <dd className="font-semibold">{textoLado(montagem)}</dd>
        <dt className="text-texto-2">Barra</dt>
        <dd>{kg(barraKg)}</dd>
        <dt className="text-texto-2">Total</dt>
        <dd>{kg(montagem.exata ? cargaKg : montada)}</dd>
      </dl>
      {!montagem.exata && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-alerta">
            {kg(cargaKg)} não fecha com as anilhas de Ajustes.
            {montagem.porLado.length > 0 && ` O desenho mostra ${kg(montada)}.`}
          </p>
          <div className="flex gap-2">
            {montagem.abaixo !== null && (
              <Botao
                variante="secundario"
                className="flex-1"
                onClick={() => onUsar(montagem.abaixo!)}
              >
                Usar {kg(montagem.abaixo)}
              </Botao>
            )}
            {montagem.acima !== null && (
              <Botao
                variante="secundario"
                className="flex-1"
                onClick={() => onUsar(montagem.acima!)}
              >
                Usar {kg(montagem.acima)}
              </Botao>
            )}
          </div>
        </div>
      )}
      <p className="text-xs text-texto-2">A barra e as anilhas disponíveis ficam em Ajustes.</p>
    </div>
  )
}

/** Um lado da barra: a ponta da barra e as anilhas, de altura proporcional ao peso, da mais pesada para fora. */
function DesenhoBarra({ porLado }: { porLado: number[] }) {
  const maior = Math.max(25, ...porLado)
  return (
    <div
      aria-hidden
      className="flex h-32 items-center rounded-2xl border border-borda bg-superficie-alta px-3"
    >
      <div className="h-3 w-10 shrink-0 rounded-l bg-texto-2/60" />
      <div className="h-5 w-2 shrink-0 bg-texto-2" />
      {porLado.map((p, i) => (
        <div key={i} className="flex shrink-0 flex-col items-center">
          <div
            className="mx-px w-4 rounded-sm border border-fundo bg-ouro"
            style={{
              height: `${Math.round(28 + (p / maior) * 72)}px`,
              opacity: 0.55 + 0.45 * (p / maior),
            }}
          />
        </div>
      ))}
      <div className="h-3 min-w-6 flex-1 rounded-r bg-texto-2/60" />
      <div className="numeros ml-3 flex shrink-0 flex-col text-xs text-texto-2">
        {porLado.length === 0
          ? 'vazia'
          : porLado.map((p, i) => <span key={i}>{formatarNumero(p)}</span>)}
      </div>
    </div>
  )
}
