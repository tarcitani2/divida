// Poses dos ratos: onde cada parte quer estar. As molas de rato.ts levam o corpo até lá.
// t é o relógio da cena; d, os segundos desde que entrou na pose; a origem fica entre os pés e y cresce para baixo.
const { sin, cos, abs, max, min, exp, PI } = Math

const BASE = {
  // quadril, peito e cabeça
  hx: -3, hy: -12, cx: 0, cy: -25, nx: 4, ny: -36,
  // ângulo do focinho (negativo olha para cima), boca aberta, altura (1 é normal), giro do corpo e orelhas
  a: 0.12, b: 0, sq: 1, rot: 0, e: 0,
  // rabo erguido e força da onda dele
  q: 0.35, w: 0.5,
  // pés, com o giro de cada um, e mãos
  f1x: 5, f1y: 0, f1r: 0, f2x: -5, f2y: 0, f2r: 0, m1x: 9, m1y: -15, m2x: -7, m2y: -15,
}
export type Alvo = typeof BASE
/** O que a cena de apertar tecla manda: h força da batida, v velocidade, f fase, mx e my onde está a alavanca. */
export interface Ajuste {
  h?: number
  solo?: number
  v?: number
  f?: number
  mx?: number
  my?: number
  /** 0 a 1: barriga que incha */
  gordo?: number
  marreta?: boolean
}
type PoseDeRato = (t: number, d: number, o: Ajuste) => Alvo

const com = (o: Partial<Alvo>): Alvo => ({ ...BASE, ...o })
const suave = (k: number) => k * k * (3 - 2 * k)
const entre = (t: number, a: number, b: number) => max(0, min(1, (t - a) / (b - a)))
/** Passada: o pé desenha um círculo achatado e bate no chão. */
const pe = (c: number, r: number, h: number, x0 = 0) => ({ x: x0 + cos(c) * r, y: -max(0, sin(c)) * h, r: sin(c) > 0 ? 0.9 * cos(c - 0.6) : -0.1 })

const corre: PoseDeRato = (t) => {
  const c = t * 17
  const [a, b] = [pe(c, 17, 13, 2), pe(c + 2.5, 17, 13, 2)]
  const [v, u] = [sin(c * 2 + 0.7), sin(c)]
  return com({
    sq: 1 - v * 0.15, hx: -8 - u * 2.5, hy: -14 - v * 3.5, cx: 5 + u * 2, cy: -26 - v * 2.5, nx: 14 + u * 3, ny: -36 - v * 2 + u * 1.5,
    a: 0.02 + v * 0.16, b: 0.3, e: -0.5, rot: 0.1 + u * 0.09, f1x: a.x, f1y: a.y, f1r: a.r, f2x: b.x, f2y: b.y, f2r: b.r,
    m1x: 10 + cos(c + PI) * 13, m1y: -19 - sin(c + PI) * 8, m2x: 4 + cos(c + 2.5 + PI) * 13, m2y: -19 - sin(c + 2.5 + PI) * 8, q: 0.8, w: 1.2,
  })
}

export const poses = {
  parado: (t) => {
    const [s, l] = [sin(t * 3.2), sin(t * 1.4)]
    return com({ sq: 1 + s * 0.05, hx: -3 + l * 2.4, cx: l, nx: 4 - l * 2, ny: -36 - s * 1.8, a: 0.12 + sin(t * 1.9) * 0.24, m1x: 9 + l * 2, m1y: -14 - s * 1.6, m2x: -8 + l * 2, m2y: -14 - s * 1.4, q: 0.4 + l * 0.2, w: 0.7 })
  },
  danca: (t) => {
    const [s, h] = [sin(t * 7), abs(cos(t * 7))]
    return com({ sq: 0.88 + h * 0.24, hx: -3 + s * 6, cx: -s * 2, nx: 4 + s * 5, ny: -34 - h * 3, a: s * 0.35, rot: s * 0.09, f1y: -max(0, s) * 6, f2y: -max(0, -s) * 6, m1x: 13 + s * 4, m1y: -30 - s * 15, m2x: -13 + s * 4, m2y: -30 + s * 15, w: 1.2, b: 0.25 })
  },
  acena: (t) => {
    const [c, h] = [t * 12, abs(sin(t * 6))]
    return com({ sq: 0.86 + h * 0.3, hy: -12 - h * 4, cy: -26 - h * 4, ny: -38 - h * 5, cx: 2, nx: 6 + sin(t * 6) * 3, a: -0.45 + sin(t * 6) * 0.12, b: 0.55 + h * 0.4, f1y: -h * 5, f2y: -h * 5, f1r: h * 0.4, f2r: h * 0.4, m1x: 14 + sin(c) * 12, m1y: -60 - cos(c * 2) * 2, m2x: -13, m2y: -22 - h * 8, e: h * 0.3, w: 1.1, q: 0.8 })
  },
  ergue: (t) => {
    const s = sin(t * 7)
    return com({ sq: 1.02 + s * 0.11, hx: -2 - s * 1.5, cy: -26 - s * 2, ny: -38, a: -0.55 + s * 0.1, b: 0.2, f1x: 8, f2x: -9, m1x: 13 + s * 2, m1y: -59 - s * 8, m2x: -11 + s * 2, m2y: -59 + s * 8, q: 0.7, w: 0.8 })
  },
  puxa: (t) => {
    const s = sin(t * 9)
    return com({ sq: 1 - s * 0.12, hx: -10 - s * 3, hy: -11, cx: -9 - s * 4, cy: -23, nx: -8 - s * 6, ny: -34 + s * 2, a: -0.3 + s * 0.15, b: 0.5, rot: -0.16 - s * 0.08, f1x: 9, f2x: 0, m1x: 15 - s * 5, m1y: -31, m2x: 9 - s * 5, m2y: -27, e: 0.5, q: 0.2, w: 0.9 })
  },
  martela: (t) => {
    const k = (t * 2.4) % 1
    const [sobe, bate] = [suave(entre(k, 0, 0.6)), entre(k, 0.6, 0.72)]
    const h = sobe * (1 - bate)
    return com({ sq: 0.92 + h * 0.2, hx: -4, cx: 2 - h * 5, nx: 8 - h * 9, ny: -35 - h * 4 + (1 - h) * 4, a: 0.4 - h * 0.7, b: h * 0.5, m1x: 22 - h * 26, m1y: -18 - h * 40, m2x: 17 - h * 24, m2y: -17 - h * 36, e: -h * 0.6, w: 0.8 })
  },
  varre: (t) => {
    const s = sin(t * 8)
    return com({ sq: 1 - abs(s) * 0.06, hx: -5 + s * 2, cx: 2 + s * 4, nx: 8 + s * 5, ny: -34, a: 0.5 + s * 0.1, m1x: 14 + s * 9, m1y: -22, m2x: 9 + s * 5, m2y: -30, w: 0.8 })
  },
  empurra: (t) => {
    const c = t * 14
    const p = sin(c * 0.5)
    const [a, b] = [pe(c, 11, 8, -17), pe(c + PI, 11, 8, -17)]
    return com({ sq: 0.94 - p * 0.13, hx: -12 + p * 6, hy: -14 - p * 2, cx: 2 - p * 2, cy: -27 + p * 2, nx: 12 + p, ny: -36 + p * 4, a: 0.35 - p * 0.2, b: 0.35, e: -0.7, rot: p * 0.04, f1x: a.x, f1y: a.y, f1r: a.r, f2x: b.x, f2y: b.y, f2r: b.r, m1x: 28, m1y: -27, m2x: 28, m2y: -13, q: 0.7, w: 1.3 })
  },
  corre,
  persegue: (t, d, o) => {
    const k = sin(t * 13)
    return { ...corre(t, d, o), m1x: 8 + k * 15, m1y: -56 + k * k * 8 + k * 8, b: 0.9, a: -0.1, nx: 15 }
  },
  voa: (t) => {
    const c = t * 21
    return com({ sq: 1 + sin(c * 0.5) * 0.1, hx: -4 + sin(c * 0.5) * 5, cx: sin(c * 0.5 + 1) * 3, nx: 4 - sin(c * 0.5) * 6, a: -0.35 + sin(c * 0.5) * 0.35, b: 1.1, e: -0.6, f1x: 8 + cos(c) * 9, f1y: -3 + sin(c) * 7, f1r: 0.7 + sin(c) * 0.6, f2x: -8 + cos(c + 2) * 9, f2y: -3 + sin(c + 2) * 7, f2r: 0.7 + sin(c + 2) * 0.6, m1x: 16 + cos(c + 1) * 9, m1y: -42 + sin(c + 1) * 13, m2x: -15 + cos(c + 3) * 9, m2y: -42 + sin(c + 3) * 13, q: 0.9, w: 1.8 })
  },
  amassa: (t, d) => com({ sq: 0.26 + exp(-d * 3.6) * cos(d * 24) * 0.2 + sin(t * 15) * 0.012, cx: 2, nx: 8, ny: -30, a: 0.1, b: 0.6, f1x: 17, f2x: -17, f1r: 0.1, f2r: -0.1, m1x: 25, m1y: -16 + sin(t * 20) * 6, m2x: -23, m2y: -16 - sin(t * 20) * 6, e: sin(t * 11) * 0.4, q: 0.1, w: 1 }),
  cai: (t) => {
    const c = t * 17
    return com({ rot: -1.45 + sin(t * 6) * 0.13, sq: 0.95 + sin(c) * 0.06, a: -0.1 + sin(c * 0.5) * 0.3, b: 0.8, f1x: 11 + cos(c) * 8, f1y: -6 + sin(c) * 7, f1r: 0.7, f2x: 4 - cos(c) * 8, f2y: -3 - sin(c) * 7, f2r: 0.7, m1x: 21 + cos(c + 1) * 7, m1y: -30 + sin(c + 1) * 8, m2x: 17 - cos(c) * 7, m2y: -20 - sin(c) * 8, w: 1.4 })
  },
  tonto: (t) => {
    const c = t * 4.6
    return com({ sq: 0.93 + sin(c * 2) * 0.06, hx: -3 - cos(c) * 5, cx: cos(c) * 3, cy: -24, nx: 5 + cos(c) * 13, ny: -33 + sin(c) * 4, a: 0.55 + sin(c) * 0.4, b: 0.45, rot: cos(c) * 0.08, f1x: 7, f2x: -8, f1y: -max(0, sin(c)) * 4, f2y: -max(0, -sin(c)) * 4, m1x: 12 + cos(c) * 7, m1y: -10, m2x: -9 + cos(c) * 7, m2y: -9, e: sin(c) * 0.6, q: 0.1, w: 1 })
  },
  cansado: (t) => {
    const s = sin(t * 12)
    return com({ sq: 0.9 + s * 0.09, hx: -7, cx: 3, cy: -20 - s * 1.6, nx: 13, ny: -23 - s * 2.4, a: 0.85 + s * 0.1, b: 0.75 + s * 0.25, e: 0.5, m1x: 9, m1y: -8, m2x: 4, m2y: -8, q: 0, w: 0.3 })
  },
  morde: (t) => {
    const p = (t * 3.3) % 1
    const [m, v] = [entre(p, 0.34, 0.46), entre(p, 0.62, 1)]
    const [k, j] = [suave(entre(p, 0, 0.34)) * (1 - m), m * (1 - v)]
    return com({ sq: 1 + k * 0.2 - j * 0.24, hx: -6 + j * 3, cx: 1 - k * 5 + j * 7, cy: -25 - k * 3 + j * 5, nx: 5 - k * 9 + j * 12, ny: -36 - k * 7 + j * 13, a: 0.1 - k * 0.95 + j * 0.75, b: k * 1.25 + (v > 0 ? abs(sin(t * 30)) * 0.3 * (1 - v) : 0), e: -k * 0.5 + j * 0.5, m1x: 16 + j * 5, m1y: -16 - k * 8, m2x: 11 + j * 4, m2y: -13 - k * 8, q: 0.5 + j * 0.5, w: 1 })
  },
  treme: (t) => {
    const [v, w] = [sin(t * 62), sin(t * 57 + 1)]
    return com({ sq: 0.93 + w * 0.035, hx: -4 + v * 1.4, cx: v * 1.6, cy: -24, nx: 1 + w * 1.8, a: -0.25 + v * 0.05, b: 0.75 + w * 0.2, e: -0.95, f1x: 3 + v, f2x: -4 + w, m1x: 11 + v * 1.4, m1y: -29, m2x: 2 + w * 1.4, m2y: -30, q: 0.95, w: 0.4 })
  },
  pula: (_, __, { h = 0, solo = 0 }) => com({ sq: 1.12 + h * 0.12 - solo * 0.42, hx: -3 - solo * 2, cy: -25 + solo * 3, ny: -36 + solo * 3, a: -0.15 - h * 0.25 + solo * 0.5, b: h * 0.7, f1y: -h * 9, f2y: -h * 7, f1r: h * 0.7, f2r: h * 0.7, f1x: 4 + solo * 4, f2x: -4 - solo * 4, m1x: 14 + h * 4, m1y: -20 - h * 24, m2x: -12 - h * 4, m2y: -20 - h * 24, q: 0.4 + h * 0.5, w: 1 }),
  bomba: (_, __, { h = 0, mx = 20, my = -30 }) => com({ sq: 1.1 - h * 0.24, hx: -7 - h * 5, hy: -12 + h, cx: 4 + h * 4, cy: -27 + h * 7, nx: 11 + h * 5, ny: -38 + h * 12, a: -0.05 + h * 0.55, b: 0.2 + h * 0.5, e: -h * 0.4, f1x: 4, f2x: -9, m1x: mx, m1y: my, m2x: mx - 5, m2y: my, q: 0.4 + h * 0.6, w: 1 }),
  gira: (_, __, { f: c = 0, v = 0 }) => com({ sq: 1 + cos(c) * (0.05 + v * 0.12), hx: -5 - cos(c) * 3, cx: 1 + sin(c) * 3, nx: 5 + sin(c) * 5, ny: -36 + cos(c) * 3, a: -0.1 + cos(c) * 0.2, b: 0.2 + v * 0.7, rot: sin(c) * 0.05, m1x: 19 + sin(c) * 6, m1y: -42 - cos(c) * 13, m2x: 15 + sin(c) * 6, m2y: -36 - cos(c) * 13, q: 0.5, w: 1 + v }),
} satisfies Record<string, PoseDeRato>

export type PoseDoRato = keyof typeof poses
