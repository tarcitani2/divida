import { Container, Graphics, Text } from 'pixi.js'
import type { Passo } from './roteiro.ts'

const ALTURA: Record<number, number> = { 1: 134, 2: 88, 3: 56 }
const COR: Record<number, number> = { 1: 0xe0a020, 2: 0x8d8fd0, 3: 0xd9704f }
const LADO: Record<number, number> = { 1: 0, 2: -1, 3: 1 }
const RASO = 20
const treme = (d: number, f: number, m: number) => (d < 0 ? 0 : Math.exp(-d * m) * Math.cos(d * f))

/** Os degraus sobem com quem cai neles. Medidas em unidades de palco, com 480 de altura. */
export function criaPodio(passos: Passo[], largura: number) {
  const raiz = new Container()
  const degraus = passos.map((p) => {
    const g = new Graphics()
    const numero = new Text({ text: `${p.lugar}º`, resolution: 4, style: { fontFamily: 'Patrick Hand', fontSize: 42, fill: 0xfff6e6, stroke: { color: 0x160f30, width: 8, join: 'round' } } })
    numero.anchor.set(0.5)
    const c = new Container({ children: [g, numero] })
    raiz.addChild(c)
    return { p, g, numero, c }
  })
  const altura = (p: Passo, t: number) => {
    const d = t - p.cai
    if (d < 0) return RASO
    if (d < 0.12) return RASO - 6
    return RASO + (ALTURA[p.lugar]! - RASO) * (1 - treme(d - 0.12, p.lugar === 1 ? 11 : 13, 3.2))
  }
  return {
    raiz,
    x: (lugar: number) => LADO[lugar]! * (largura + 4),
    altura,
    atualiza(t: number, chao: number, meio: number) {
      for (const { p, g, numero, c } of degraus) {
        const h = altura(p, t)
        c.position.set(meio + LADO[p.lugar]! * (largura + 4), chao)
        const am = 1 + treme(t - p.cai, 24, 6) * 0.1
        c.scale.set(am, 1 / am)
        g.clear()
        for (const [m, cor] of [[6, 0xcdbff0], [3.4, 0x160f30], [0, COR[p.lugar]!]] as const) g.rect(-largura / 2 - m, -h - m, largura + m * 2, h + m * 2).fill(cor)
        g.rect(largura / 2 - 17, -h, 17, h).fill({ color: 0x1e0e46, alpha: 0.3 })
        g.rect(-largura / 2, -h, largura, 5).fill({ color: 0xfff6e6, alpha: 0.35 })
        numero.visible = h > 40
        numero.position.set(-6, -h + 31)
      }
    },
  }
}
