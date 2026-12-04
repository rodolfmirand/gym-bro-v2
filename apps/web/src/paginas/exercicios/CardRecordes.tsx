import type { MelhorSerie, RecordesDaBase } from '@gymbro/shared'
import { useRecordesDoExercicio } from '../../dados/recordes'
import { textoSerieFeita } from '../../dados/execucao'
import { Card } from '../../ui/componentes/Card'
import { formatarNumero } from '../../ui/formato'
import { IconeRecordeAtivo } from '../../ui/icones'

const formatoData = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
})
const kg = (valor: number, casas = 2) => `${formatarNumero(valor, casas)} kg`
const data = (m: MelhorSerie) => formatoData.format(m.serie.concluidaEm)

/**
 * Recordes do exercício (S4.2, ADR-0045), no detalhe da biblioteca: 1RM real, e1RM, maior carga por reps e maior
 * volume, por base (bilateral e unilateral). Sem registros, explica que aparecem depois do primeiro treino.
 */
export function CardRecordes({ exercicioId }: { exercicioId: string }) {
  const bases = useRecordesDoExercicio(exercicioId)
  if (bases === undefined) return null
  if (bases.length === 0)
    return (
      <Card titulo="Recordes">
        <p className="text-texto-2">
          Quando você registrar treinos com este exercício, os recordes aparecem aqui.
        </p>
      </Card>
    )
  return (
    <Card
      titulo={
        <span className="flex items-center gap-2">
          <IconeRecordeAtivo aria-hidden width={18} height={18} className="text-ouro" />
          Recordes
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        {bases.map((b) => (
          <SecaoBase key={b.base} recordes={b} comTitulo={bases.length > 1} />
        ))}
      </div>
    </Card>
  )
}

function SecaoBase({ recordes: r, comTitulo }: { recordes: RecordesDaBase; comTitulo: boolean }) {
  const destaques = [
    r.umRm && { rotulo: '1RM', valor: kg(r.umRm.valor), detalhe: data(r.umRm) },
    r.e1rm && {
      rotulo: 'e1RM',
      valor: kg(r.e1rm.valor, 1),
      detalhe: `${textoSerieFeita(r.e1rm.serie)} · ${data(r.e1rm)}`,
    },
    r.volume && {
      rotulo: 'Volume',
      valor: kg(Math.round(r.volume.valor), 0),
      detalhe: data(r.volume),
    },
  ].filter((d) => d !== null)

  return (
    <section className="flex flex-col gap-2">
      {comTitulo && (
        <h3 className="text-sm font-semibold text-texto-2">
          {r.base === 'bilateral' ? 'Os dois lados juntos' : 'Unilateral (um lado por vez)'}
        </h3>
      )}
      {destaques.length > 0 && (
        <dl className="grid grid-cols-3 gap-2">
          {destaques.map((d) => (
            <div key={d.rotulo} className="rounded-xl bg-superficie-alta p-2.5">
              <dt className="text-xs text-texto-2">{d.rotulo}</dt>
              <dd className="numeros text-base font-bold">{d.valor}</dd>
              <dd className="numeros text-xs text-texto-2">{d.detalhe}</dd>
            </div>
          ))}
        </dl>
      )}
      {r.porReps.length > 0 && (
        <table className="numeros w-full text-sm">
          <caption className="mb-1 text-left text-xs text-texto-2">Maior carga por reps</caption>
          <tbody className="divide-y divide-borda">
            {r.porReps.map((l) => (
              <tr key={l.reps}>
                <th scope="row" className="py-1.5 text-left font-normal text-texto-2">
                  {l.reps} {l.reps === 1 ? 'rep' : 'reps'}
                </th>
                <td className="py-1.5 text-right font-semibold">
                  {l.valor > 0 ? kg(l.valor) : 'peso do corpo'}
                </td>
                <td className="w-20 py-1.5 text-right text-xs text-texto-2">{data(l)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
