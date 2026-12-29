// Aeróbicos do treino (ADR-0068): cronômetro, registro, correção e os textos com os números.
import {
  calcularRitmo,
  camposDaModalidade,
  type AerobicoExecutado,
  type CamposRegistro,
  type Intervalos,
  type MetaAerobica,
  type ModalidadeAerobica,
  type UnidadeRitmo,
} from '@gymbro/shared'
import { Dexie } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'
import { formatarNumero } from '../ui/formato'
import { banco } from './banco'
import { formatarCronometro } from './execucao'
import { repositorio } from './repositorio'

/** O que o usuário informa de um aeróbico. */
export type ValoresAerobico = Omit<
  AerobicoExecutado,
  keyof CamposRegistro | 'sessaoId' | 'exercicioSessaoId' | 'exercicioId' | 'concluidaEm'
>

export const VALORES_VAZIOS: ValoresAerobico = {
  duracaoSegundos: 0,
  distanciaMetros: null,
  esforco: null,
  inclinacaoPercentual: null,
  nivel: null,
  andares: null,
  fcMedia: null,
  fcMaxima: null,
  calorias: null,
  intervalos: null,
  notas: '',
}

export function valoresDoAerobico(a: AerobicoExecutado): ValoresAerobico {
  const chaves = Object.keys(VALORES_VAZIOS) as (keyof ValoresAerobico)[]
  return Object.fromEntries(chaves.map((c) => [c, a[c]])) as ValoresAerobico
}

/** Mensagem do primeiro valor inválido; `null` se dá para salvar. */
export function erroDosValores(v: ValoresAerobico): string | null {
  const fora = (valor: number | null, min: number, max: number) =>
    valor !== null && !(valor >= min && valor <= max)
  if (v.duracaoSegundos < 1) return 'Informe a duração ou use o cronômetro.'
  if (v.duracaoSegundos > 86_400) return 'A duração vai até 24 horas.'
  if (fora(v.distanciaMetros, 1, 1_000_000)) return 'A distância vai de 0,001 a 1.000 km.'
  if (fora(v.inclinacaoPercentual, 0, 40)) return 'A inclinação vai de 0 a 40%.'
  if (fora(v.nivel, 0, 100)) return 'O nível vai de 0 a 100.'
  if (fora(v.andares, 1, 5000)) return 'Os andares vão de 1 a 5.000.'
  if (fora(v.fcMedia, 30, 250) || fora(v.fcMaxima, 30, 250))
    return 'A frequência cardíaca vai de 30 a 250 bpm.'
  if (v.fcMedia !== null && v.fcMaxima !== null && v.fcMedia > v.fcMaxima)
    return 'A FC média não pode passar da máxima.'
  if (fora(v.calorias, 1, 20_000)) return 'As calorias vão de 1 a 20.000.'
  if (v.intervalos) {
    if (fora(v.intervalos.tiros, 1, 100)) return 'Os tiros vão de 1 a 100.'
    if (fora(v.intervalos.forteSegundos, 1, 3600)) return 'O tempo forte vai de 1 s a 1 hora.'
    if (fora(v.intervalos.leveSegundos, 0, 3600)) return 'O tempo leve vai até 1 hora.'
  }
  return null
}

// ——— Textos ———

/** "32:10" ou "1:05:00". */
export const formatarTempoAerobico = (segundos: number) => formatarCronometro(segundos * 1000)

/** "5,2 km", ou "800 m" na natação e no remo abaixo de 1 km. */
export function formatarDistancia(metros: number): string {
  return metros < 1000 ? `${formatarNumero(metros, 0)} m` : `${formatarNumero(metros / 1000, 2)} km`
}

const sufixoRitmo: Record<Exclude<UnidadeRitmo, 'km_h'>, string> = {
  min_km: '/km',
  min_500m: '/500 m',
  min_100m: '/100 m',
}

/** "6:11/km", "24,5 km/h"; `null` sem distância ou numa modalidade sem ritmo. */
export function textoRitmo(
  modalidade: ModalidadeAerobica,
  a: Pick<AerobicoExecutado, 'duracaoSegundos' | 'distanciaMetros'>,
): string | null {
  const unidade = camposDaModalidade[modalidade].ritmo
  const ritmo = unidade && calcularRitmo(a, unidade)
  if (!unidade || ritmo === null) return null
  if (unidade === 'km_h') return `${formatarNumero(ritmo, 1)} km/h`
  const s = Math.round(ritmo)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${sufixoRitmo[unidade]}`
}

/** Os números principais: "32:10 · 5,2 km · 6:11/km · esforço 7". */
export function textoAerobico(modalidade: ModalidadeAerobica, a: AerobicoExecutado): string {
  return [
    formatarTempoAerobico(a.duracaoSegundos),
    a.distanciaMetros !== null && formatarDistancia(a.distanciaMetros),
    textoRitmo(modalidade, a),
    a.esforco !== null && `esforço ${a.esforco}`,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** "45 min", "1 h 10 min"; com segundos quebrados, "12:30". */
function textoDuracaoMeta(segundos: number): string {
  if (segundos % 60 !== 0) return formatarTempoAerobico(segundos)
  const h = Math.floor(segundos / 3600)
  const min = (segundos % 3600) / 60
  return [h > 0 && `${h} h`, min > 0 && `${min} min`].filter(Boolean).join(' ')
}

const textoIntervalos = (i: Intervalos) => `${i.tiros} × ${i.forteSegundos} s / ${i.leveSegundos} s`

/** Meta da ficha (ADR-0070): "45 min · 7 km · esforço 4 · 8 × 30 s / 90 s"; `null` se nada foi definido. */
export function textoMeta(modalidade: ModalidadeAerobica, m: MetaAerobica): string | null {
  const partes = [
    m.duracaoSegundos !== null && textoDuracaoMeta(m.duracaoSegundos),
    m.distanciaMetros !== null &&
      camposDaModalidade[modalidade].distancia &&
      formatarDistancia(m.distanciaMetros),
    m.esforco !== null && `esforço ${m.esforco}`,
    m.intervalos && textoIntervalos(m.intervalos),
  ].filter(Boolean)
  return partes.length > 0 ? partes.join(' · ') : null
}

/** O resto do que foi informado: "8 × 30 s / 90 s · nível 8 · FC 150 (máx. 172) · 320 kcal"; `null` se nada. */
export function detalhesAerobico(a: AerobicoExecutado): string | null {
  const fc =
    a.fcMedia !== null
      ? `FC ${a.fcMedia}${a.fcMaxima !== null ? ` (máx. ${a.fcMaxima})` : ''}`
      : a.fcMaxima !== null && `FC máx. ${a.fcMaxima}`
  const partes = [
    a.intervalos && textoIntervalos(a.intervalos),
    a.inclinacaoPercentual !== null && `inclinação ${formatarNumero(a.inclinacaoPercentual, 1)}%`,
    a.nivel !== null && `nível ${formatarNumero(a.nivel, 1)}`,
    a.andares !== null && `${formatarNumero(a.andares, 0)} andares`,
    fc,
    a.calorias !== null && `${formatarNumero(a.calorias, 0)} kcal`,
  ].filter(Boolean)
  return partes.length > 0 ? partes.join(' · ') : null
}

// ——— Cronômetro ———

/** Fica só no aparelho, em `meta`. O tempo sai do relógio: fechar o app não atrasa a conta. */
export type CronometroAerobico = {
  /** Quando voltou a contar; `null` = pausado. */
  desde: number | null
  /** Tempo das contagens anteriores à última pausa. */
  acumuladoMs: number
}

const PREFIXO = 'cronometroAerobico:'
const chave = (exercicioSessaoId: string) => PREFIXO + exercicioSessaoId

export const decorridoMs = (c: CronometroAerobico | undefined, agora: number) =>
  c ? c.acumuladoMs + (c.desde === null ? 0 : Math.max(0, agora - c.desde)) : 0

async function lerCronometro(id: string): Promise<CronometroAerobico | undefined> {
  const valor = (await banco.meta.get(chave(id)))?.valor
  return typeof valor === 'string' ? (JSON.parse(valor) as CronometroAerobico) : undefined
}

const gravarCronometro = (id: string, c: CronometroAerobico) =>
  banco.meta.put({ chave: chave(id), valor: JSON.stringify(c) })

/** Cronômetros dos aeróbicos, por id do exercício da sessão. */
export async function cronometrosDe(ids: string[]): Promise<Map<string, CronometroAerobico>> {
  const lidos = await Promise.all(ids.map(lerCronometro))
  return new Map(ids.flatMap((id, i) => (lidos[i] ? [[id, lidos[i]] as const] : [])))
}

/** Começa ou retoma. */
export async function iniciarCronometro(id: string): Promise<void> {
  const c = await lerCronometro(id)
  if (c && c.desde !== null) return
  await gravarCronometro(id, { desde: Date.now(), acumuladoMs: c?.acumuladoMs ?? 0 })
}

export async function pausarCronometro(id: string): Promise<void> {
  const c = await lerCronometro(id)
  if (!c || c.desde === null) return
  await gravarCronometro(id, { desde: null, acumuladoMs: decorridoMs(c, Date.now()) })
}

export async function zerarCronometro(id: string): Promise<void> {
  await banco.meta.delete(chave(id))
}

// ——— Registro ———

/** O aeróbico feito num exercício da sessão. */
async function feitoEm(exercicioSessaoId: string): Promise<AerobicoExecutado | undefined> {
  return banco.aerobicosExecutados
    .where('exercicioSessaoId')
    .equals(exercicioSessaoId)
    .filter((a) => a.deletedAt === null)
    .first()
}

/** Grava o aeróbico do exercício e apaga o cronômetro; se já estava feito, corrige os valores. */
export function concluirAerobico(
  exercicioSessaoId: string,
  valores: ValoresAerobico,
): Promise<AerobicoExecutado> {
  return banco.transaction(
    'rw',
    [banco.exerciciosSessao, banco.aerobicosExecutados, banco.meta],
    async () => {
      const e = await repositorio.obter('exerciciosSessao', exercicioSessaoId)
      if (!e) throw new Error('Este exercício não está mais no treino.')
      const erro = erroDosValores(valores)
      if (erro) throw new Error(erro)
      const dados = { ...valores, notas: valores.notas.trim() }
      const feito = await feitoEm(exercicioSessaoId)
      if (feito) return repositorio.editar('aerobicosExecutados', feito.id, dados)
      const agora = Date.now()
      // Cronômetro esquecido ligado e duração corrigida para menos: terminou antes de agora.
      const sobraMs =
        decorridoMs(await lerCronometro(exercicioSessaoId), agora) - valores.duracaoSegundos * 1000
      await zerarCronometro(exercicioSessaoId)
      return repositorio.criar('aerobicosExecutados', {
        ...dados,
        sessaoId: e.sessaoId,
        exercicioSessaoId,
        exercicioId: e.exercicioId,
        concluidaEm: agora - Math.max(0, Math.round(sobraMs)),
      })
    },
  )
}

/** Corrige um aeróbico de um treino já finalizado. */
export async function corrigirAerobico(id: string, valores: ValoresAerobico): Promise<void> {
  const erro = erroDosValores(valores)
  if (erro) throw new Error(erro)
  await repositorio.editar('aerobicosExecutados', id, { ...valores, notas: valores.notas.trim() })
}

export async function excluirAerobico(id: string): Promise<void> {
  await repositorio.excluir('aerobicosExecutados', id)
}

/** Todos os registros do exercício, do mais recente para o mais antigo. */
export async function historicoAerobico(exercicioId: string): Promise<AerobicoExecutado[]> {
  const todos = await banco.aerobicosExecutados
    .where('[exercicioId+concluidaEm]')
    .between([exercicioId, Dexie.minKey], [exercicioId, Dexie.maxKey])
    .reverse()
    .toArray()
  return todos.filter((a) => a.deletedAt === null)
}

export function useHistoricoAerobico(exercicioId: string): AerobicoExecutado[] | undefined {
  return useLiveQuery(() => historicoAerobico(exercicioId), [exercicioId])
}
