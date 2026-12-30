import type { Pedido } from '../../contratos/mensagens.ts'
import type { Repertorio } from '../../contratos/ensaio.ts'
import type { BemVindo, Minigame, Plateia, Sala } from './conexao.ts'

export interface Contexto {
  jogo: BemVindo
  sala: Sala
  pede(p: Pedido): void
  navega(id: string): void
  recado(texto: string): void
  nome(personagem: string): string
  cor(personagem: string): string
  /** troca a sala deste PC por outra, da rede ou da internet */
  entraNaSala(url: string): void
  /** o código secreto deu certo: espera os amigos chegarem */
  libera(): Promise<void>
  /** diz quem é; o apelido fica lembrado no aparelho */
  apresenta(apelido: string, senha: string): void
  /** sai da sala. O dono fecha a dele. */
  sai(): void
  /** toca as vinhetas de novo */
  abertura(): Promise<void>
  /** toca um loading qualquer */
  loading(): Promise<void>
  /** o que o modo teste sabe encenar */
  repertorio: Repertorio
  /** reaplica letra e formato de tela */
  formata(): void
}

/** Contrato de uma tela: monta e, a cada notícia do servidor, atualiza. */
export interface Tela {
  id: string
  /** mostra um loading ao entrar */
  loading?: boolean
  monta(raiz: HTMLElement, ctx: Contexto): { atualiza?(): void; plateia?(p: Plateia): void; brinca?(m: Minigame): void; desmonta?(): void } | void
}
