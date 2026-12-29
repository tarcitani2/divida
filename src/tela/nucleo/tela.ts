import type { Pedido } from '../../contratos/mensagens.ts'
import type { BemVindo, Sala } from './conexao.ts'

export interface Contexto {
  jogo: BemVindo
  sala: Sala
  pede(p: Pedido): void
  navega(id: string): void
  nome(personagem: string): string
}

/** Contrato de uma tela: monta e, a cada notícia do servidor, atualiza. */
export interface Tela {
  id: string
  monta(raiz: HTMLElement, ctx: Contexto): { atualiza?(): void; desmonta?(): void } | void
}
