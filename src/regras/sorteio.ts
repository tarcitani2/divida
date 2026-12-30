import type { Partida } from '../contratos/partida.ts'

/** Próximo número da semente, de 0 até quase 1 (algoritmo mulberry32). */
export function sorteia(p: Partida): number {
  p.sorteio = (p.sorteio + 0x6d2b79f5) | 0
  let t = Math.imul(p.sorteio ^ (p.sorteio >>> 15), 1 | p.sorteio)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
}

/** Inteiro de `de` a `ate`, com os dois incluídos. */
export const sorteiaInteiro = (p: Partida, de: number, ate: number) => de + Math.floor(sorteia(p) * (ate - de + 1))

/** Tira um item ao acaso da lista. */
export const retira = <T>(p: Partida, lista: T[]): T => lista.splice(sorteiaInteiro(p, 0, lista.length - 1), 1)[0]!
