import type { Conteudo } from '../../contratos/conteudo.ts'
import type { Gesto, Vista } from '../../contratos/minigame.ts'

/** Sorteio de 0 a quase 1. Vem de fora, para o teste mandar nele. */
export type Acaso = () => number
export type Valores = Conteudo['economia']['minigame']

/**
 * Um jogo da mesa inteira. `E` é o estado, que só o servidor guarda e que muda no lugar.
 * Nada depende de reflexo exato: a rede atrasa cada um de um jeito.
 */
export interface Minigame<E, V extends Vista = Vista> {
  id: V['qual']
  /** tem escolha secreta: não serve para tela dividida */
  segredo: boolean
  cria(jogadores: string[], acaso: Acaso): E
  gesto(e: E, quem: string, gesto: Gesto): void
  passa(e: E, segundos: number, acaso: Acaso): void
  acabou(e: E): boolean
  /** o que todos podem ver */
  mostra(e: E): V
  premios(e: E, valores: Valores, acaso: Acaso): Record<string, number>
}

/** Prêmio por colocação, do melhor grupo para o pior. Empatados dividem o que os lugares deles valem; o último paga o mico. */
export function porLugar(grupos: string[][], { premios, castigo }: Valores) {
  let lugar = 0
  return Object.fromEntries(
    grupos.flatMap((g, i) => {
      const soma = premios.slice(lugar, (lugar += g.length)).reduce((a, b) => a + b, 0)
      const valor = i && i === grupos.length - 1 ? castigo : Math.round(soma / g.length / 10) * 10
      return g.map((id) => [id, valor])
    }),
  )
}
