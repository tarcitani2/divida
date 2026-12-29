import type { Graphics } from 'pixi.js'
import type { Corpo } from '../../contratos/turma.ts'
import { mola } from '../nucleo/mola.ts'

type Ponto = [number, number]
type Nuca = Corpo['nuca']
export type Humor = 'papo' | 'atento' | 'tenso' | 'zoado' | 'ajudado' | 'neutro'
const [PRETO, FIO] = [0x07040f, 0xcdbff0]
const { sin, cos, abs, PI } = Math

/** Alvos do corpo sentado, em relação à cadeira. Mão perto de zero está no colo. */
interface Alvo { x: number; y: number; a: number; c: number; lx: number; ly: number; rx: number; ry: number }
const COLO = { lx: -26, ly: -6, rx: 26, ry: -6 }
/** `i` varia o jeito de cada assento; `al` é para onde a ação está, de -1 a 1. */
const HUMORES: Record<Humor, (i: number, t: number, al: number) => Alvo> = {
  papo: (i, t) => ({ x: sin(t * 0.9 + i) * 2, y: 0, a: (i % 2 ? -1 : 1) * 0.07 + sin(t * 1.3 + i) * 0.03, c: (i % 2 ? -1 : 1) * (0.2 + sin(t * 2.1 + i) * 0.1), ...COLO, rx: i % 3 ? 26 : 34 + sin(t * 7) * 5, ry: i % 3 ? -6 : -62 + sin(t * 9) * 7 }),
  atento: (i, t, al) => ({ x: al * 3, y: sin(t * 2.2 + i * 1.7) * 1.1, a: al * 0.05, c: al * 0.2 + sin(t * 1.1 + i * 2) * 0.05, ...COLO }),
  tenso: (i, t, al) => {
    const [cabeca, treme] = [i % 3 === 0, sin(t * 31 + i) * 0.8]
    return { x: al * 5 + treme, y: -5 + sin(t * 6 + i) * 1.2, a: al * 0.1, c: al * 0.24 + treme * 0.02, lx: cabeca ? -19 : -26, ly: cabeca ? -84 : -6, rx: cabeca ? 19 : i % 3 === 1 ? 31 : 26, ry: cabeca ? -84 : i % 3 === 1 ? -50 + sin(t * 13) * 3 : -6 }
  },
  zoado: (i, t) => {
    const [q, v] = [abs(sin(t * 10 + i)), i % 4]
    return { x: sin(t * 5 + i) * 3, y: -q * 6, a: sin(t * 5 + i) * 0.1, c: sin(t * 10 + i) * 0.16, lx: v === 1 ? -12 + sin(t * 8) * 2 : -26, ly: v === 1 ? -80 : -6, rx: [20 + sin(t * 8) * 5, 12, 38, 26][v]!, ry: [-122 + q * 7, -80, -96 - q * 10, -20 + q * 16][v]! }
  },
  ajudado: (i, t) => {
    const [q, v, s] = [sin(t * 9 + i * 0.7), i % 3, sin(t * 4.5 + i * 0.5)]
    return { x: s * 5, y: -abs(q) * 5, a: s * 0.12, c: -s * 0.1, lx: v === 1 ? -7 - abs(q) * 9 : -30 + s * 9, ly: v === 1 ? -116 : -114, rx: v === 1 ? 7 + abs(q) * 9 : v === 2 ? 26 : 30 + s * 9, ry: v === 1 ? -116 : v === 2 ? -6 : -114 }
  },
  neutro: (i, t) => {
    const v = i % 4
    return { x: 0, y: v === 1 ? 3 : 0, a: v === 1 ? 0.1 : 0, c: v === 1 ? 0.42 + sin(t * 1.4) * 0.05 : v === 2 ? sin(t * 3.4) * 0.2 : 0, ...COLO, rx: v === 0 ? 17 + sin(t * 11) * 2 : 26, ry: v === 0 ? -88 : -6 }
  },
}
const MOLAS: Record<keyof Alvo, [number, number]> = { x: [13, 0.38], y: [17, 0.36], a: [12, 0.34], c: [10, 0.3], lx: [19, 0.42], ly: [19, 0.42], rx: [19, 0.42], ry: [19, 0.42] }

const oval = (x: number, y: number, a: number, b: number, n = 28): Ponto[] => Array.from({ length: n }, (_, i) => [x + cos((i / n) * 2 * PI) * a, y + sin((i / n) * 2 * PI) * b])
/** Contorno de cabelo: `cachos` ondas de profundidade `fundo`. */
const cabelo = ({ a, b, cachos, fundo }: Nuca, y: number): Ponto[] =>
  Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * 2 * PI
    const k = 1 + (cachos ? abs(sin((t * cachos) / 2 + 0.3)) * fundo - fundo * 0.35 : 0)
    return [cos(t) * a * k, y + sin(t) * b * k]
  })
const MARCAS: Record<Nuca['marcas'][number], (a: number) => Ponto[][]> = {
  raspado: () => [],
  tufo: () => [[[8, -17], [20, -24], [27, -15], [22, -4], [14, -6]]],
  brinco: () => [],
  capuz: () => [],
  bone: (a) => [[[-a, -4], [-a * 0.8, -20], [0, -26], [a * 0.8, -20], [a, -4]]],
  palha: () => [oval(0, -12, 33, 8), [[-15, -13], [-12, -29], [12, -29], [15, -13]]],
  cartola: () => [oval(0, -14, 25, 5), [[-15, -15], [-15, -45], [15, -45], [15, -15]]],
  coque: () => [oval(0, -26, 10, 10)],
  laco: () => [[[0, -18], [-19, -30], [-20, -9]], [[0, -18], [19, -30], [20, -9]]],
  fone: () => [oval(-19, 3, 6, 9), oval(19, 3, 6, 9), [[-19, 0], [-15, -22], [0, -28], [15, -22], [19, 0], [13, -16], [0, -21], [-13, -16]]],
  gorro: (a) => [[[-a, -6], [-a * 0.85, -22], [0, -28], [a * 0.85, -22], [a, -6]], oval(0, -31, 5, 5)],
  fios: () => [[[-1, -17], [-7, -32], [-4, -31], [2, -17]], [[2, -17], [9, -30], [11, -28], [5, -16]]],
  coroa: (a) => [[[-a, -10], [-a, -30], [-a * 0.45, -21], [0, -34], [a * 0.45, -21], [a, -30], [a, -10]]],
  moicano: () => [[[-12, -10], [-9, -30], [-5, -19], [0, -36], [4, -19], [9, -30], [12, -10]]],
}

/** Uma pessoa de costas, sentada: só cabeça, ombros e braços se mexem. */
export function criaAssento(nuca: Nuca | null, i: number) {
  const molas = Object.fromEntries(Object.entries(MOLAS).map(([k, [w, d]]) => [k, mola(w, d, HUMORES.papo(i, 0, 0)[k as keyof Alvo])])) as Record<keyof Alvo, ReturnType<typeof mola>>
  let agito = 0
  let maoAlta = { x: 26, y: -60 }
  const em = { x: 0, y: 0 }
  return {
    em,
    /** De onde saem tomate e balão, na medida do assento. */
    mao: () => maoAlta,
    toque: () => void (agito = 0.5),
    desenha(g: Graphics, k: number, humor: Humor, t: number, segundos: number, al: number) {
      const { x: X, y: Y } = em
      const duas = (p: Ponto[], fio = 2.4) => {
        const pontos = p.flatMap(([x, y]) => [X + x * k, Y + y * k])
        g.poly(pontos).stroke({ width: fio * k, color: FIO, alpha: 0.62, join: 'round' })
        g.poly(pontos).fill(PRETO)
      }
      if (nuca) {
        agito -= segundos
        const alvo = agito > 0 && humor !== 'papo' ? HUMORES.zoado(i + 2, t * 1.4, al) : HUMORES[humor](i, t + i * 0.13, al)
        const p = {} as Alvo
        for (const c of Object.keys(alvo) as (keyof Alvo)[]) p[c] = molas[c].vai(alvo[c], segundos)
        const [ca, sa] = [cos(p.a), sin(p.a)]
        const gira = ([x, y]: Ponto): Ponto => [p.x + x * ca - y * sa, p.y + x * sa + y * ca]
        const braco = (lado: number, mx: number, my: number) => {
          if (my > -24) return
          const [ox, oy] = [lado * 25, -45]
          const sobra = Math.max(0, 46 - Math.hypot(mx - ox, my - oy)) * 0.5 + 5
          const linha = [[ox, oy], [(ox + mx) / 2 + lado * sobra, (oy + my) / 2 + 4], [mx, my]].map((q) => gira(q as Ponto)).map(([x, y]) => [X + x * k, Y + y * k]) as [Ponto, Ponto, Ponto]
          for (const [largura, color, alpha] of [[14.6, FIO, 0.62], [12, PRETO, 1]] as const) {
            g.moveTo(...linha[0]).quadraticCurveTo(...linha[1], ...linha[2]).stroke({ width: largura * k, color, alpha, cap: 'round' })
            g.circle(...linha[2], (largura / 2 + 1.5) * k).fill({ color, alpha })
          }
          maoAlta = { x: (linha[2][0] - X) / k, y: (linha[2][1] - Y) / k }
        }
        duas([[-34, 8], [-33, -32], [-26, -47], [-9, -54], [9, -54], [26, -47], [33, -32], [34, 8]].map((q) => gira(q as Ponto)))
        if (nuca.marcas.includes('capuz')) duas(oval(0, -53, 20, 13).map(gira))
        const [esquerdaAlta, direitaAlta] = [p.ly < -66, p.ry < -66]
        if (!esquerdaAlta) braco(-1, p.lx, p.ly)
        if (!direitaAlta) braco(1, p.rx, p.ry)
        const [cc, sc] = [cos(p.c * 0.8), sin(p.c * 0.8)]
        const naCabeca = ([x, y]: Ponto): Ponto => gira([p.c * 9 + x * cc - y * sc, -74 + x * sc + y * cc])
        const raspado = nuca.marcas.includes('raspado')
        for (const s of [-1, 1]) duas(oval(s * (raspado ? 15.5 : nuca.a * 0.86), 2, 4, 5.6).map(naCabeca))
        duas([[-7.5, 8], [7.5, 8], [7.5, 30], [-7.5, 30]].map((q) => naCabeca(q as Ponto)), 0.1)
        if (raspado) duas(oval(0, 1, 15.4, 18.5).map(naCabeca))
        duas(cabelo(nuca, raspado ? -6 : 0).map(naCabeca))
        for (const m of nuca.marcas) for (const forma of MARCAS[m](nuca.a)) duas(forma.map(naCabeca))
        if (esquerdaAlta) braco(-1, p.lx, p.ly)
        if (direitaAlta) braco(1, p.rx, p.ry)
      }
      // encosto da cadeira, na frente do corpo
      duas([[-31, 14], [-30, -23], [-27, -32], [-17, -35], [17, -35], [27, -32], [30, -23], [31, 14]], 2)
    },
  }
}
