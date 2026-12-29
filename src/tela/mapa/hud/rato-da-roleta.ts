import { calmo } from '../../nucleo/ritmo.ts'
import { criaRato } from '../../ratos/rato.ts'
import type { PoseDoRato } from '../../ratos/poses.ts'

const [LARGURA, ALTURA] = [230, 250]
const ESCALA = 1.45

/** O fortão que dá o tranco na roleta, às vezes vai junto e sempre volta orgulhoso. */
export function criaRatoDaRoleta() {
  const raiz = document.createElement('canvas')
  raiz.className = 'rato-da-roleta'
  raiz.width = LARGURA * 2
  raiz.height = ALTURA * 2
  const g = raiz.getContext('2d')!
  const rato = criaRato(0)
  let girou = -Infinity
  let espera = false
  let quadro = 0
  let antes = performance.now()
  const cena = (t: number): [pose: PoseDoRato, x: number, y: number] => {
    const d = t - girou
    if (d < 0.35) return ['puxa', 70, 238]
    if (d < 1.1) {
      // foi junto com a roda
      const k = (d - 0.35) / 0.75
      return ['voa', 70 + Math.sin(k * Math.PI) * 60, 238 - Math.sin(k * Math.PI) * 130]
    }
    if (d < 1.7) return ['amassa', 70, 238]
    if (d < 3.6) return ['tonto', 70, 238]
    return [espera && t % 6 < 1.8 ? 'acena' : 'parado', 70, 238]
  }
  const desenha = (agora: number) => {
    quadro = requestAnimationFrame(desenha)
    const dt = Math.min(0.05, (agora - antes) / 1000)
    antes = agora
    const t = agora / 1000
    const [pose, x, y] = calmo ? (['parado', 70, 238] as const) : cena(t)
    g.setTransform(2, 0, 0, 2, 0, 0)
    g.clearRect(0, 0, LARGURA, ALTURA)
    rato.desenha(g, x, y, ESCALA, pose, t, dt)
  }
  quadro = requestAnimationFrame(desenha)
  return {
    raiz,
    tranco: () => void (girou = performance.now() / 1000),
    espera: (sim: boolean) => void (espera = sim),
    desmonta: () => cancelAnimationFrame(quadro),
  }
}
