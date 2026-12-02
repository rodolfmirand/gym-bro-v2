// Configurações do usuário (S1.6, ADR-0007, ADR-0023): registro único com id fixo, criado na primeira mudança.
import {
  configuracoesPadrao,
  ID_CONFIGURACOES,
  type Anilha,
  type Configuracoes,
} from '@gymbro/shared'
import { useLiveQuery } from 'dexie-react-hooks'
import { banco } from './banco'
import { repositorio } from './repositorio'

/** Configurações sem os campos de controle: o que o app usa. */
export type ValoresConfiguracoes = Omit<
  Configuracoes,
  'createdAt' | 'updatedAt' | 'deletedAt' | 'deviceId'
>

function valores(salvo: Configuracoes | undefined): ValoresConfiguracoes {
  if (!salvo || salvo.deletedAt !== null) return configuracoesPadrao
  const { createdAt: _c, updatedAt: _u, deletedAt: _d, deviceId: _a, ...resto } = salvo
  return resto
}

/** Configurações atuais (as salvas ou as padrão); para cálculos fora de componentes, como a calculadora de anilhas. */
export async function obterConfiguracoes(): Promise<ValoresConfiguracoes> {
  return valores(await banco.configuracoes.get(ID_CONFIGURACOES))
}

/** Configurações atuais, atualizadas ao vivo; `undefined` enquanto carrega. */
export function useConfiguracoes(): ValoresConfiguracoes | undefined {
  return useLiveQuery(async () => valores(await banco.configuracoes.get(ID_CONFIGURACOES)))
}

/** Salva na hora (sem botão "Salvar"): cria o registro na primeira mudança e depois só edita. */
export async function salvarConfiguracoes(
  mudancas: Partial<Omit<ValoresConfiguracoes, 'id'>>,
): Promise<void> {
  const atual = await banco.configuracoes.get(ID_CONFIGURACOES)
  if (atual && atual.deletedAt === null) {
    await repositorio.editar('configuracoes', ID_CONFIGURACOES, mudancas)
  } else {
    await repositorio.criar('configuracoes', { ...configuracoesPadrao, ...mudancas })
  }
}

/** Anilhas da mais pesada para a mais leve, como ficam no suporte. */
export function ordenarAnilhas(anilhas: Anilha[]): Anilha[] {
  return [...anilhas].sort((a, b) => b.pesoKg - a.pesoKg)
}
