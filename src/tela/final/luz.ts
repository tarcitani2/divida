import { Sprite, Texture } from 'pixi.js'

export interface Holofote {
  x: number
  y: number
  raio: number
}
/** Metade do tamanho basta: a beira da luz é macia. */
const NITIDEZ = 0.5

/** Camada escura com buracos: fica depois dos personagens e antes dos balões. */
export function criaLuz() {
  const tela = document.createElement('canvas')
  const g = tela.getContext('2d')!
  const textura = Texture.from(tela)
  const raiz = new Sprite(textura)
  return {
    raiz,
    atualiza(w: number, h: number, escuro: number, focos: Holofote[]) {
      raiz.visible = escuro > 0.01
      if (!raiz.visible) return
      const [W, H] = [Math.ceil(w * NITIDEZ), Math.ceil(h * NITIDEZ)]
      if (tela.width !== W || tela.height !== H) {
        ;[tela.width, tela.height] = [W, H]
        textura.source.resize(W, H)
      }
      g.setTransform(NITIDEZ, 0, 0, NITIDEZ, 0, 0)
      g.globalCompositeOperation = 'source-over'
      g.clearRect(0, 0, w, h)
      g.fillStyle = `rgba(7, 4, 15, ${escuro})`
      g.fillRect(0, 0, w, h)
      g.globalCompositeOperation = 'destination-out'
      for (const { x, y, raio } of focos) {
        const alto = x * 0.4 + w * 0.3
        g.fillStyle = 'rgba(0, 0, 0, 0.4)'
        g.beginPath()
        g.moveTo(alto - 9, 0)
        g.lineTo(alto + 9, 0)
        g.lineTo(x + raio * 0.82, y)
        g.lineTo(x - raio * 0.82, y)
        g.fill()
        const d = g.createRadialGradient(x, y, raio * 0.55, x, y, raio)
        d.addColorStop(0, '#000')
        d.addColorStop(1, 'transparent')
        g.fillStyle = d
        g.beginPath()
        g.arc(x, y, raio, 0, 7)
        g.fill()
      }
      textura.source.update()
      raiz.setSize(w, h)
    },
  }
}
