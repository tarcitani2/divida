import { Container, Graphics, Sprite, type Texture } from 'pixi.js'

const PANO = 200
const ALTURA = 486
/** Altura das tábuas da frente, numa tela de 720. */
export const TABUAS = 17
/** Sanefa e tábuas crescem com a tela; no celular em pé, quem manda é a largura. */
export const medidaDaMoldura = (w: number, h: number) => Math.min(h / 720, w / 560)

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

  const forra = (w: number, daMoldura: number) => {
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
      for (let x = daMoldura / 2 - PANO - Math.ceil(daMoldura / 800) * 400; x < daMoldura; x += 400) {
        const s = new Sprite(peca('moldura'))
        s.position.set(x, y)
        onde.addChild(s)
      }
    }
    corteDeCima.clear().rect(0, 0, daMoldura, 56).fill(0)
    corteDeBaixo.clear().rect(0, 0, daMoldura, TABUAS).fill(0)
  }
  return {
    raiz,
    /** `h` é a altura da tela inteira; `chao`, onde o pano acaba e as tábuas começam. */
    atualiza(aberta: number, t: number, w: number, h: number, chao: number, beira: number) {
      const k = medidaDaMoldura(w, h)
      if (w / k !== largura) forra(w, w / k)
      largura = w / k
      for (const e of [sanefa, corteDeCima, tabuas, corteDeBaixo]) e.scale.set(k)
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
