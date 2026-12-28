import { Equipamento, GrupoMuscular, rotuloEquipamento, rotuloGrupoMuscular } from '@gymbro/shared'
import { useMemo } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { Pagina } from '../../layout/Pagina'
import { IconeMusculo } from '../../ui/anatomia/IconeMusculo'
import { BotaoIcone } from '../../ui/componentes/BotaoIcone'
import { Chip } from '../../ui/componentes/Chip'
import { IconeEquipamento } from '../../ui/IconeEquipamento'
import { IconeMais, IconeVoltar } from '../../ui/icones'
import { filtrarExercicios } from './busca'
import { useExercicios } from './dados'
import { ListaDeExercicios } from './ItemExercicio'

const ordemEquipamentos = Object.keys(rotuloEquipamento) as Equipamento[]

/** Exercícios de um grupo muscular ou os aeróbicos (ADR-0068), com filtro de equipamento (S1.4, ADR-0025). */
export function GrupoExercicios() {
  const { grupo: grupoNaRota } = useParams()
  const navegar = useNavigate()
  const local = useLocation()
  const [parametros, setParametros] = useSearchParams()
  const exercicios = useExercicios()

  const grupoLido = GrupoMuscular.safeParse(grupoNaRota)
  const grupo = grupoNaRota === 'aerobico' ? 'aerobico' : grupoLido.success ? grupoLido.data : null
  const equipamentoLido = Equipamento.safeParse(parametros.get('equip'))
  const equipamento = equipamentoLido.success ? equipamentoLido.data : null

  const doGrupo = useMemo(
    () =>
      exercicios && grupo
        ? filtrarExercicios(exercicios, { texto: '', grupo, equipamento: null })
        : [],
    [exercicios, grupo],
  )
  // Só os equipamentos que aparecem neste grupo.
  const equipamentos = ordemEquipamentos.filter((q) => doGrupo.some((e) => e.equipamento === q))
  const resultado = equipamento ? doGrupo.filter((e) => e.equipamento === equipamento) : doGrupo

  if (!grupo) return <Navigate to="/exercicios" replace />
  const rotulo = grupo === 'aerobico' ? 'Aeróbico' : rotuloGrupoMuscular[grupo]

  const escolher = (q: Equipamento | null) =>
    setParametros(q ? { equip: q } : {}, { replace: true })
  const voltar = () => (local.key === 'default' ? navegar('/exercicios') : navegar(-1))

  return (
    <Pagina
      titulo={rotulo}
      voltar={<BotaoIcone icone={IconeVoltar} rotulo="Voltar" fantasma onClick={voltar} />}
      acao={
        <>
          {grupo !== 'aerobico' && <IconeMusculo grupo={grupo} tamanho={48} />}
          <BotaoIcone
            icone={IconeMais}
            rotulo={grupo === 'aerobico' ? 'Novo aeróbico' : `Novo exercício de ${rotulo}`}
            destaque
            onClick={() => navegar(`/exercicios/novo?grupo=${grupo}`)}
          />
        </>
      }
    >
      {equipamentos.length > 1 && (
        <div
          role="group"
          aria-label="Equipamento"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]"
        >
          <Chip ativo={equipamento === null} onClick={() => escolher(null)}>
            Todos
          </Chip>
          {equipamentos.map((q) => (
            <Chip
              key={q}
              ativo={equipamento === q}
              onClick={() => escolher(equipamento === q ? null : q)}
            >
              <IconeEquipamento equipamento={q} tamanho={18} className="-ml-1" />
              {rotuloEquipamento[q]}
            </Chip>
          ))}
        </div>
      )}

      {exercicios && <ListaDeExercicios exercicios={resultado} todos={exercicios} />}
    </Pagina>
  )
}
