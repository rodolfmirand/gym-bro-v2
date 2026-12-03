import { createContext } from 'react'

/** Espaço do cabeçalho onde a página atual põe o botão de voltar (ADR-0034). */
export const EspacoVoltar = createContext<HTMLElement | null>(null)
