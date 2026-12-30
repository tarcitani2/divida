import { Container, Graphics, Sprite, type Texture } from 'pixi.js'

const PANO = 200
const ALTURA = 486

/** Cortina, sanefa listrada e tábuas da frente. `aberta` vai de 0 a 1. */
export function criaCortina(peca: (id: string) => Texture) {
  const raiz = new Container()
  const lados = [-1, 1].map((lado) => {
    const c = new Container()
    raiz.addChild(c)
    return { lado, c }
  })
  const sanefa = new Container()
  const tabuas = new Container()
  const corteDeCima = new Graphics()
  const corteDeBaixo = new Graphics()
  sanefa.mask = corteDeCima
  tabuas.mask = corteDeBaixo
  raiz.addChild(sanefa, corteDeCima, tabuas, corteDeBaixo)
  let largura = 0

  const forra = (w: number) => {
    for (const { c } of lados) {
      c.removeChildren().forEach((f) => f.destroy())
      for (let k = Math.ceil(w / 2 / PANO) + 1; k >= 0; k--) {
        const s = new Sprite(peca('cortina'))
        s.position.set(-PANO * (k + 1), 8)
        c.addChild(s)
      }
    }
    for (const [onde, y] of [[sanefa, 0], [tabuas, -463]] as const) {
      onde.removeChildren().forEach((f) => f.destroy())
      for (let x = w / 2 - PANO - Math.ceil(w / 800) * 400; x < w; x += 400) {
        const s = new Sprite(peca('moldura'))
        s.position.set(x, y)
        onde.addChild(s)
      }
    }
    corteDeCima.clear().rect(0, 0, w, 56).fill(0)
    corteDeBaixo.clear().rect(0, 0, w, 17).fill(0)
  }
  return {
    raiz,
    atualiza(aberta: number, t: number, w: number, chao: number, beira: number) {
      if (w !== largura) forra(w)
      largura = w
      tabuas.y = corteDeBaixo.y = chao
      const distancia = aberta * (w / 2 - beira)
      for (const { lado, c } of lados) {
        c.position.set(w / 2 + lado * distancia, 0)
        c.scale.set(-lado, (chao + 4) / ALTURA)
        c.children.forEach((s, k) => (s.skew.x = Math.sin(t * 1.7 + k) * 0.012))
      }
    },
  }
}
