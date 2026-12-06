import { createContext } from 'react'

/** Espaço do cabeçalho onde a página atual põe o botão de voltar (ADR-0034). */
export const EspacoVoltar = createContext<HTMLElement | null>(null)

/** A página está no painel lateral do editor de PC (ADR-0055): o voltar fica junto do título, sem portal. */
export const NoPainel = createContext(false)
