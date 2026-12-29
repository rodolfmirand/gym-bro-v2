import { Link, useNavigate } from 'react-router'
import { modelos, SEMANAS_MODELO, type Modelo } from '../dados/modelos'
import { useProgramas, type ResumoPrograma } from '../dados/programas'
import { Pagina } from '../layout/Pagina'
import { Botao } from '../ui/componentes/Botao'
import { BotaoIcone } from '../ui/componentes/BotaoIcone'
import { EstadoVazio } from '../ui/componentes/EstadoVazio'
import { classeLinha, classeLista, Selo, Seta, TituloSecao } from '../ui/componentes/Lista'
import { IconeFichas, IconeMais } from '../ui/icones'
import { filtrarExercicios, separarPorTipo } from './exercicios/busca'
import { useExercicios } from './exercicios/dados'
import { caminhoPrograma, plural } from './fichas/caminhos'

/** Aba Fichas: programas de treino (S2.1), modelos sugeridos (S2.5) e a biblioteca de exercícios (ADR-0025). */
export function Fichas() {
  const navegar = useNavigate()
  const exercicios = useExercicios()
  const programas = useProgramas()
  const biblioteca = exercicios
    ? separarPorTipo(filtrarExercicios(exercicios, { texto: '', grupo: null, equipamento: null }))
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
      <div className={classeLista}>
        <Link to="/exercicios" className={classeLinha}>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Exercícios</span>
            <span className="block text-sm text-texto-2">
              {biblioteca === null
                ? 'Biblioteca de exercícios'
                : `${biblioteca.musculacao.length} de musculação · ${biblioteca.aerobico.length} de aeróbico`}
            </span>
          </span>
          <Seta />
        </Link>
      </div>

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
        <section aria-labelledby="titulo-programas" className="mt-2 flex flex-col gap-1">
          <TituloSecao id="titulo-programas">Programas</TituloSecao>
          <ul className={classeLista}>
            {programas.map((r) => (
              <ItemPrograma key={r.programa.id} resumo={r} />
            ))}
          </ul>
        </section>
      )}

      {/* Modelos prontos: tocar abre a prévia; "Usar modelo" cria uma cópia editável (ADR-0032). Só depois dos
          programas carregarem, para a lista não pular para baixo quando eles aparecem. */}
      {programas !== undefined && (
        <section aria-labelledby="titulo-modelos" className="mt-2 flex flex-col gap-1">
          <TituloSecao id="titulo-modelos">Modelos</TituloSecao>
          <ul className={classeLista}>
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
      <Link to={caminhoPrograma(programa.id)} className={classeLinha}>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="truncate font-semibold">{programa.nome}</span>
            {programa.ativo && <Selo>Ativo</Selo>}
          </span>
          <span className="block text-sm text-texto-2">{detalhes.join(' · ')}</span>
        </span>
        <Seta />
      </Link>
    </li>
  )
}

function ItemModelo({ modelo }: { modelo: Modelo }) {
  return (
    <li>
      <Link to={`/fichas/modelos/${modelo.slug}`} className={classeLinha}>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{modelo.nome}</span>
          <span className="block text-sm text-texto-2">{modelo.objetivo}</span>
          <span className="mt-0.5 block text-xs text-texto-2/80">
            {plural(modelo.dias.length, 'dia', 'dias')} por semana · {SEMANAS_MODELO} semanas
          </span>
        </span>
        <Seta />
      </Link>
    </li>
  )
}
