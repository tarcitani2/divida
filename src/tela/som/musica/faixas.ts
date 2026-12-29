import type { Banda } from './banda.ts'
import { acordeDo, COMPASSOS, hz, MELODIA } from './partitura.ts'

/** Um compasso por vez: `i` é qual, `volta` quantas vezes a faixa já rodou, `e` a colcheia em segundos. */
interface Compasso {
  i: number
  volta: number
  t: number
  e: number
  zona: string
}
export interface Faixa {
  /** segundos de uma colcheia */
  colcheia: number
  compassos: number
  toca(b: Banda, c: Compasso): void
}
const TEMA = 0.3
const GALOPE = 0.2

const notas = (i: number, oitava = 1) => acordeDo(i).notas.map((n) => hz(n) * oitava)
const baixo = (b: Banda, { i, t, e }: Compasso, v = 1) => {
  const [a, q] = acordeDo(i).baixo
  b.tuba(t, hz(a), v)
  b.tuba(t + 2 * e, hz(q), 0.8 * v)
  if (i % 4 === 3) b.tuba(t + 3 * e, hz(q) * 1.122, 0.45 * v)
}
const PANDEIRO = [0.5, 0.22, 0.8, 0.25, 0.45, 0.25, 0.9, 0.4]
const pandeiro = (b: Banda, { t, e }: Compasso, v = 1) => PANDEIRO.forEach((p, k) => b.pele(t + (k * e) / 2 + (k % 2 ? 0.012 : 0), k % 4 === 2 ? 2600 : 6800, p * v, k % 4 === 2 ? 0.09 : 0.045))
const cavaco = (b: Banda, { i, t, e }: Compasso, v = 1) => {
  b.rasga(t + e, notas(i), v)
  b.rasga(t + 2.5 * e, notas(i), 0.55 * v)
  b.rasga(t + 3 * e, notas(i).reverse(), 0.9 * v)
}
const melodia = ({ i, t, e }: Compasso, toca: (t: number, f: number, dura: number) => void) => MELODIA[i]!.forEach(([p, n, d]) => toca(t + p * e, hz(n), d * e * 0.94))

/** O que cada zona da ilha põe por cima da base. Mesmo andamento e mesmo tom: a troca não tem corte. */
const ZONAS: Record<string, (b: Banda, c: Compasso) => void> = {
  // samba-rock: guitarra picotada e uma buzina de vez em quando
  centrao(b, c) {
    const { i, t, e } = c
    for (const [k, v] of [[0.5, 0.5], [1, 0.9], [1.5, 0.4], [2.5, 0.8], [3.5, 0.6]] as const) b.rasga(t + k * e, notas(i), v, 0.004, 0.13)
    if (i % 8 === 7) for (const k of [2, 2.5]) b.metal(t + k * e, hz('A4'), 0.16, 0.8)
  },
  // sossego: dedilhado e escova
  praia(b, { i, t, e }) {
    const n = notas(i)
    ;[0, 1, 2, 1].forEach((q, k) => b.rasga(t + k * e, [n[q]!], 0.75, 0, 0.6))
    for (const k of [1, 3]) b.pele(t + k * e, 4200, 0.3, 0.2, 0.6)
  },
  // partido alto: cuíca e tamborim
  morro(b, { i, t, e }) {
    for (const k of [0, 1, 1.5, 2.5, 3.5]) b.pele(t + k * e, 1900, 0.55, 0.05, 4)
    b.cuica(t + e * 0.5, 210, 330, 0.5)
    b.cuica(t + e * 2, 330, 240, 0.7)
    if (i % 2) b.cuica(t + e * 3, 240, 400, 0.5)
    b.rasga(t + 3 * e, notas(i), 0.5)
  },
  // viola em terças e sanfona
  roca(b, { i, t, e }) {
    const n = notas(i, 0.5)
    ;[0, 2, 1, 2].forEach((q, k) => b.rasga(t + k * e, [n[q]!, n[q]! * 2], 0.7, 0.014, 0.5))
    b.fole(t, notas(i), 4 * e, 0.8)
  },
}

/** Quando a banda descansa, fica só o lugar: carros, ondas, cachorro ao longe ou grilos. */
const AMBIENTE: Record<string, (b: Banda, c: Compasso) => void> = {
  centrao(b, { i, t }) {
    b.pele(t, 180, 1.3, 1.2, 0.5)
    if (i % 7 === 3) for (const k of [0, 0.22]) b.metal(t + k, hz('F4'), 0.14, 0.25)
  },
  praia: (b, { i, t }) => i % 3 === 0 && b.pele(t, 520, 1.6, 3.2, 0.4),
  morro(b, { i, t }) {
    b.pele(t, 320, 0.8, 1.2, 0.8)
    if (i % 5 === 2) for (const k of [0, 0.2, 0.55]) b.cuica(t + k, 420, 260, 0.18)
  },
  roca(b, { i, t }) {
    for (let k = 0; k < 9; k++) if (k % 4 !== 3) b.pele(t + k * 0.055 + (i % 2) * 0.4, 5200, 5, 0.03, 12)
  },
}

const mapa: Faixa = {
  colcheia: TEMA,
  compassos: COMPASSOS,
  toca(b, c) {
    // depois de dois minutos e meio, a banda descansa duas voltas
    if (c.volta % 10 >= 8) return void AMBIENTE[c.zona]?.(b, c)
    baixo(b, c, 0.72)
    pandeiro(b, c, 0.5)
    ZONAS[c.zona]?.(b, c)
    if (c.volta % 4 === 1) melodia(c, (t, f, d) => b.assobia(t, f, d, 0.75))
    else b.respira()
  },
}

export const faixas: Record<string, Faixa> = {
  'tema-titulo': {
    colcheia: TEMA,
    compassos: COMPASSOS,
    toca(b, c) {
      baixo(b, c)
      cavaco(b, c)
      pandeiro(b, c)
      // volta par com melodia; ímpar só com a base e a sanfona, para não cansar
      if (c.volta % 2 === 0 || c.i >= 12) melodia(c, b.assobia)
      else {
        b.respira()
        b.fole(c.t, notas(c.i), 4 * c.e)
      }
    },
  },
  mapa,
  'palco-tensao': {
    colcheia: 0.25,
    compassos: 4,
    toca(b, { i, t, e }) {
      // meio-tom acima a cada compasso: o aperto cresce
      for (let k = 0; k < 4; k++) b.tuba(t + k * e, hz('D2') * 2 ** (i / 12), 0.35 + i * 0.12, 0.2)
      b.pele(t + 2 * e, 7200, 0.3 + i * 0.12, 0.3)
    },
  },
  minigame: {
    colcheia: GALOPE,
    compassos: COMPASSOS,
    toca(b, c) {
      const { i, t, e } = c
      baixo(b, c, 0.8)
      for (let k = 0; k < 4; k++) for (const [d, v] of [[0, 0.8], [0.5, 0.35], [0.75, 0.5]] as const) b.pele(t + (k + d) * e, 3200, v, 0.05)
      for (const k of [1, 3]) b.rasga(t + k * e, notas(i), 0.8, 0.005, 0.14)
      melodia(c, (q, f, d) => b.piano(q, f, Math.min(0.5, d * 1.4)))
    },
  },
  loading: {
    colcheia: GALOPE,
    compassos: 8,
    toca(b, c) {
      const { i, t, e } = c
      const [a, q] = acordeDo(i).baixo
      b.piano(t, hz(a) * 2, 0.3, 1.5)
      b.piano(t + 2 * e, hz(q) * 2, 0.3, 1.4)
      for (const k of [1, 3]) for (const f of notas(i)) b.piano(t + k * e, f, 0.16, 0.8)
      melodia(c, (x, f, d) => b.piano(x, f, Math.min(0.4, d * 1.3), 1.6))
    },
  },
  'final-suspense': {
    colcheia: TEMA,
    compassos: 4,
    toca(b, { i, t, e }) {
      for (let k = 0; k < 32; k++) b.pele(t + (k * e) / 8, 1500, 0.16 + ((i * 32 + k) / 128) * 0.3, 0.05, 0.7)
      b.tuba(t, hz(i % 2 ? 'C#2' : 'D2'), 0.6, 1)
    },
  },
  'final-festa': {
    colcheia: 0.27,
    compassos: COMPASSOS,
    toca(b, c) {
      baixo(b, c)
      cavaco(b, c)
      pandeiro(b, c, 1.2)
      melodia(c, (t, f, d) => {
        b.assobia(t, f, d, 0.8)
        b.metal(t, f / 2, d * 1.1, 0.8)
      })
      if (c.i % 4 === 3) for (const k of [0, 1, 2]) b.metal(c.t + (2 + k * 0.5) * c.e, notas(c.i)[k]!, 0.3, 0.7)
    },
  },
}
