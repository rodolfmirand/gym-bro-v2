import { Link, useNavigate } from 'react-router'
import { modelos, SEMANAS_MODELO, type Modelo } from '../dados/modelos'
import { useProgramas, type ResumoPrograma } from '../dados/programas'
import { Pagina } from '../layout/Pagina'
import { Botao } from '../ui/componentes/Botao'
import { BotaoIcone } from '../ui/componentes/BotaoIcone'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { IconeAvancar, IconeExercicios, IconeFichas, IconeMais, IconeModelo } from '../ui/icones'
import { filtrarExercicios } from './exercicios/busca'
import { useExercicios } from './exercicios/dados'
import { caminhoPrograma, plural } from './fichas/caminhos'

/** Aba Fichas: programas de treino (S2.1), modelos sugeridos (S2.5) e a biblioteca de exercícios (ADR-0025). */
export function Fichas() {
  const navegar = useNavigate()
  const exercicios = useExercicios()
  const programas = useProgramas()
  const total = exercicios
    ? filtrarExercicios(exercicios, { texto: '', grupo: null, equipamento: null }).length
    : null

  return (
    <Pagina
      titulo="Fichas"
      acao={
        programas && programas.length > 0 ? (
          <BotaoIcone
            icone={IconeMais}
            rotulo="Novo programa"
            destaque
            onClick={() => navegar('/fichas/novo')}
          />
        ) : undefined
      }
    >
      {/* A biblioteca de exercícios fica dentro da aba Fichas (ADR-0025). */}
      <Link
        to="/exercicios"
        className="flex min-h-16 items-center gap-4 rounded-2xl border border-borda bg-superficie p-4 active:bg-superficie-alta"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ouro/15 text-ouro">
          <IconeExercicios aria-hidden width={24} height={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Exercícios</span>
          <span className="block text-sm text-texto-2">
            {total === null ? 'Biblioteca de exercícios' : `${total} na biblioteca`}
          </span>
        </span>
        <IconeAvancar aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
      </Link>

      {programas === undefined ? null : programas.length === 0 ? (
        <EstadoVazio
          icone={IconeFichas}
          titulo="Nenhum programa ainda"
          texto="Monte seu programa com as semanas e os dias de treino."
          acao={
            <Botao icone={IconeMais} onClick={() => navegar('/fichas/novo')}>
              Novo programa
            </Botao>
          }
        />
      ) : (
        <section aria-labelledby="titulo-programas" className="flex flex-col gap-2">
          <h2 id="titulo-programas" className="text-sm font-semibold text-texto-2">
            Programas
          </h2>
          <ul className="flex flex-col gap-2">
            {programas.map((r) => (
              <ItemPrograma key={r.programa.id} resumo={r} />
            ))}
          </ul>
        </section>
      )}

      {/* Modelos prontos: tocar abre a prévia; "Usar modelo" cria uma cópia editável (ADR-0032). Só depois dos
          programas carregarem, para a lista não pular para baixo quando eles aparecem. */}
      {programas !== undefined && (
        <section aria-labelledby="titulo-modelos" className="flex flex-col gap-2">
          <h2 id="titulo-modelos" className="text-sm font-semibold text-texto-2">
            Modelos
          </h2>
          <ul className="flex flex-col gap-2">
            {modelos.map((m) => (
              <ItemModelo key={m.slug} modelo={m} />
            ))}
          </ul>
        </section>
      )}
    </Pagina>
  )
}

function ItemPrograma({
  resumo: { programa, semanas, diasPorSemana, semanasDeload },
}: {
  resumo: ResumoPrograma
}) {
  const detalhes = [
    plural(semanas, 'semana', 'semanas'),
    diasPorSemana === 0
      ? 'sem dias de treino'
      : `${plural(diasPorSemana, 'treino', 'treinos')} por semana`,
    semanasDeload > 0 && (semanasDeload === 1 ? '1 de deload' : `${semanasDeload} de deload`),
  ].filter(Boolean)

  return (
    <li>
      <Link
        to={caminhoPrograma(programa.id)}
        className="flex min-h-16 items-center gap-4 rounded-2xl border border-borda bg-superficie p-4 active:bg-superficie-alta"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-superficie-alta text-texto">
          <IconeFichas aria-hidden width={24} height={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-semibold">{programa.nome}</span>
            {programa.ativo && (
              <span className="shrink-0 rounded-md bg-ouro/15 px-1.5 py-0.5 text-xs font-medium text-ouro">
                Ativo
              </span>
            )}
          </span>
          <span className="block text-sm text-texto-2">{detalhes.join(' · ')}</span>
        </span>
        <IconeAvancar aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
      </Link>
    </li>
  )
}

function ItemModelo({ modelo }: { modelo: Modelo }) {
  return (
    <li>
      <Link
        to={`/fichas/modelos/${modelo.slug}`}
        className="flex min-h-16 items-center gap-4 rounded-2xl border border-borda bg-superficie p-4 active:bg-superficie-alta"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-superficie-alta text-ouro">
          <IconeModelo aria-hidden width={24} height={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{modelo.nome}</span>
          <span className="block text-sm text-texto-2">{modelo.objetivo}</span>
          <span className="block text-xs text-texto-2">
            {plural(modelo.dias.length, 'dia', 'dias')} por semana · {SEMANAS_MODELO} semanas
          </span>
        </span>
        <IconeAvancar aria-hidden width={20} height={20} className="shrink-0 text-texto-2" />
      </Link>
    </li>
  )
}
