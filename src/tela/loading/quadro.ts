import { criaRato, type TipoDeRato } from '../ratos/rato.ts'
import type { Ajuste, PoseDoRato } from '../ratos/poses.ts'

export const FUNDO = '#000'
export const CLARO = '#f3ecff'
const LETRA = "'Patrick Hand', cursive"
type Traco = (p: Path2D) => void
type Risco = (g: CanvasRenderingContext2D) => void

// ——— contas de tempo ———
export const limita = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
/** 0 antes de `a`, 1 depois de `b`. */
export const entre = (t: number, a: number, b: number) => limita((t - a) / (b - a))
export const mistura = (a: number, b: number, k: number) => a + (b - a) * k
export const suave = (k: number) => k * k * (3 - 2 * k)
export const quica = (k: number) => {
  const [n, d] = [7.5625, 2.75]
  if (k < 1 / d) return n * k * k
  if (k < 2 / d) return n * (k - 1.5 / d) ** 2 + 0.75
  if (k < 2.5 / d) return n * (k - 2.25 / d) ** 2 + 0.9375
  return n * (k - 2.625 / d) ** 2 + 0.984375
}
/** Balanço que morre: para tudo que leva pancada. */
export const treme = (d: number, f = 22, m = 5) => (d < 0 ? 0 : Math.exp(-d * m) * Math.cos(d * f))

/** O papel em que as cenas desenham: silhueta de uma cor só, com um vão preto em volta de cada peça. */
export interface Papel {
  g: CanvasRenderingContext2D
  cor: string
  dt: number
  /** Chamado pelo motor a cada quadro. */
  comeca(): void
  esquece(): void
  rato(x: number, y: number, tipo: TipoDeRato, pose: PoseDoRato, t: number, lado?: 1 | -1, escala?: number, ajuste?: Ajuste, cor?: string, vao?: string): void
  peca(traco: Traco, opcoes?: { cor?: string; vao?: number }): void
  risco(largura: number, traco: Risco, cor?: string): void
  bolha(x: number, y: number, r: number, cor?: string): void
  fumaca(x: number, y: number, k: number, r?: number): void
  /** Amassa ou estica a partir do apoio, conservando o volume. */
  borracha(x: number, y: number, altura: number, desenha: () => void, giro?: number): void
  em(x: number, y: number, desenha: () => void, giro?: number): void
  letra(texto: string, tamanho: number, opcoes?: { cor?: string; vao?: number; brilho?: number }): void
  /** Roda de hamster: aro, travas e raios que entortam com a velocidade. */
  roda(x: number, y: number, raio: number, giro: number, torto: number, raios?: number): void
}

export function criaPapel(g: CanvasRenderingContext2D): Papel {
  const ratos = new Map<string, ReturnType<typeof criaRato>>()
  const usados = new Map<TipoDeRato, number>()
  let base = new DOMMatrix()
  const p: Papel = {
    g,
    cor: CLARO,
    comeca() {
      usados.clear()
      base = g.getTransform().inverse()
    },
    esquece: () => ratos.clear(),
    dt: 0,
    rato(x: number, y: number, tipo: TipoDeRato, pose: PoseDoRato, t: number, lado: 1 | -1 = 1, escala = 1.6, ajuste: Ajuste = {}, cor = p.cor, vao = FUNDO) {
      const n = (usados.get(tipo) ?? 0) + 1
      usados.set(tipo, n)
      const chave = `${tipo}/${n}`
      let r = ratos.get(chave)
      if (!r) ratos.set(chave, (r = criaRato(tipo)))
      const { x: X, y: Y } = base.multiply(g.getTransform()).transformPoint({ x, y })
      r.desenha(g, x, y, escala, pose, t, p.dt, { lado, silhueta: [cor, vao], ajuste, mundo: [X, Y] })
    },
    peca(traco: Traco, { cor = p.cor, vao = 7 }: { cor?: string; vao?: number } = {}) {
      const c = new Path2D()
      traco(c)
      g.lineJoin = 'round'
      if (vao) {
        g.lineWidth = vao
        g.strokeStyle = FUNDO
        g.stroke(c)
      }
      g.fillStyle = cor
      g.fill(c)
    },
    risco(largura: number, traco: Risco, cor = p.cor) {
      g.lineWidth = largura
      g.strokeStyle = cor
      g.beginPath()
      traco(g)
      g.stroke()
    },
    bolha: (x: number, y: number, r: number, cor?: string) => p.peca((c) => c.arc(x, y, Math.max(0, r), 0, 7), { cor }),
    fumaca(x: number, y: number, k: number, r = 40) {
      if (k <= 0 || k >= 1) return
      for (let i = 0; i < 7; i++) {
        const d = r * Math.sqrt(k) * (i % 2 ? 1 : 0.6)
        p.bolha(x + Math.cos(i * 0.9) * d, y + Math.sin(i * 0.9) * d * 0.7 - k * 14, r * 0.27 * (1 - k))
      }
    },
    borracha(x: number, y: number, altura: number, desenha: () => void, giro = 0) {
      const sy = limita(altura, 0.2, 2.4)
      p.em(x, y, () => {
        g.scale(sy ** -0.6, sy)
        desenha()
      }, giro)
    },
    em(x: number, y: number, desenha: () => void, giro = 0) {
      g.save()
      g.translate(x, y)
      g.rotate(giro)
      desenha()
      g.restore()
    },
    letra(texto: string, tamanho: number, { cor = p.cor, vao = 0.24, brilho = 0 } = {}) {
      Object.assign(g, { font: `${tamanho}px ${LETRA}`, textAlign: 'center', textBaseline: 'alphabetic', lineJoin: 'round' })
      g.save()
      if (vao) {
        Object.assign(g, { lineWidth: tamanho * vao, strokeStyle: FUNDO })
        g.strokeText(texto, 0, 0)
      }
      if (brilho) Object.assign(g, { shadowColor: cor, shadowBlur: brilho })
      Object.assign(g, { lineWidth: tamanho * 0.09, strokeStyle: cor, fillStyle: cor })
      g.strokeText(texto, 0, 0)
      g.fillText(texto, 0, 0)
      g.restore()
    },
    roda(x: number, y: number, raio: number, giro: number, torto: number, raios = 6) {
      for (const [w, c] of [[raio * 0.18, FUNDO], [raio * 0.105, p.cor]] as const) p.risco(w, (q) => q.arc(x, y, raio, 0, 7), c)
      for (let i = 0; i < raios * 2; i++) {
        const b = giro + (i * Math.PI) / raios
        p.risco(3.6, (q) => {
          q.moveTo(x + Math.cos(b) * (raio - 5), y + Math.sin(b) * (raio - 5))
          q.lineTo(x + Math.cos(b) * (raio + 5), y + Math.sin(b) * (raio + 5))
        }, FUNDO)
      }
      for (let i = 0; i < raios; i++) {
        const b = giro + (i * 2 * Math.PI) / raios
        p.risco(2.5, (q) => {
          q.moveTo(x, y)
          q.quadraticCurveTo(x + Math.cos(b - torto) * raio * 0.54, y + Math.sin(b - torto) * raio * 0.54, x + Math.cos(b) * raio * 0.94, y + Math.sin(b) * raio * 0.94)
        })
      }
      p.bolha(x, y, 9)
    },
  }
  return p
}

/** O que muda a cada quadro. O palco vai de 0 a 400, com o chão perto de 300; `esq` e `dir` são as bordas da tela. */
export interface Momento {
  t: number
  dt: number
  esq: number
  dir: number
  /** embalo das teclas, de 0 a 1 */
  v: number
  /** relógio que acelera com o embalo */
  fase: number
  golpes: number
  /** segundos desde o último toque */
  desde: number
  /** memória da cena, zerada quando ela começa */
  mem: Record<string, number>
}
export interface Cena {
  id: string
  frase: string
  /** segundos da piada; sem ela, a cena só vive de tecla */
  dura?: number
  porcento?(t: number): number
  desenha(p: Papel, m: Momento): void
}
