import type { Conteudo } from '../contratos/conteudo.ts'
import type { Acontecimento, Jogador, Partida } from '../contratos/partida.ts'

/** Rascunho de uma ação: a cópia da partida que vai mudando e o que já aconteceu. */
export interface Jogada {
  p: Partida
  c: Conteudo
  conectados: string[]
  aconteceu: Acontecimento[]
}

export const jogadorDe = (p: Partida, id: string): Jogador => {
  const j = p.jogadores.find((x) => x.id === id)
  if (!j) throw new Error(`Jogador "${id}" não está na partida`)
  return j
}

export const trechoDe = (c: Conteudo, id: string) => {
  const t = c.mapa.trechos.find((x) => x.id === id)
  if (!t) throw new Error(`Trecho "${id}" não existe no mapa`)
  return t
}
