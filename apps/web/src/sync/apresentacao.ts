// Como o estado do sync aparece na tela (ADR-0050): ícone, texto e cor andam juntos, nunca a cor sozinha.
import type { ComponentType, SVGProps } from 'react'
import {
  IconeEnviarSync,
  IconeErroSync,
  IconeOffline,
  IconeSincronizado,
  IconeSincronizando,
} from '../ui/icones'
import type { ResumoSync } from './sincronizar'

export type Apresentacao = {
  icone: ComponentType<SVGProps<SVGSVGElement>>
  texto: string
  alerta: boolean
  girando: boolean
}

const alteracoes = (n: number) => `${n} ${n === 1 ? 'alteração' : 'alterações'}`

/** `null` sem chave: o app é só local e não mostra nada de sync. */
export function apresentar(s: ResumoSync): Apresentacao | null {
  const pendentes = s.pendentes ?? 0
  switch (s.estado) {
    case 'sem_chave':
      return null
    case 'sincronizando':
      return { icone: IconeSincronizando, texto: 'Sincronizando…', alerta: false, girando: true }
    case 'erro':
      return {
        icone: IconeErroSync,
        texto: s.erro ?? 'Erro ao sincronizar.',
        alerta: true,
        girando: false,
      }
    case 'sem_conexao':
      return {
        icone: IconeOffline,
        texto: pendentes > 0 ? `Sem conexão · ${alteracoes(pendentes)} para enviar` : 'Sem conexão',
        alerta: false,
        girando: false,
      }
    case 'ocioso':
      return pendentes > 0
        ? {
            icone: IconeEnviarSync,
            texto: `${alteracoes(pendentes)} para enviar`,
            alerta: false,
            girando: false,
          }
        : { icone: IconeSincronizado, texto: 'Sincronizado', alerta: false, girando: false }
  }
}

const formatoData = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

/** "agora mesmo", "há 5 min", "há 2 h" ou "4 de dez., 14:30". */
export function textoUltimaSync(instante: number, agora = Date.now()): string {
  const minutos = Math.floor((agora - instante) / 60_000)
  if (minutos < 1) return 'agora mesmo'
  if (minutos < 60) return `há ${minutos} min`
  if (minutos < 24 * 60) return `há ${Math.floor(minutos / 60)} h`
  return formatoData.format(instante)
}
