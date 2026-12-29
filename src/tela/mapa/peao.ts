import { Container, Graphics, Sprite, Text, type Spritesheet } from 'pixi.js'
import type { Lugar } from './ilha.ts'

const TAMANHO = 0.74
const TOPO = -68

/** Um boneco no mapa: sombra, corpo e o que aparece em cima da cabeça. */
export function criaPeao(pecas: Spritesheet, id: string) {
  const raiz = new Container()
  const sombra = new Graphics().ellipse(0, 0, 13, 4.6).fill({ color: 0x0c0628, alpha: 0.5 })
  const corpo = new Sprite(pecas.textures[`boneco-${id}`])
  corpo.scale.set(TAMANHO)
  const seta = new Sprite(pecas.textures['mapa-seta'])
  seta.position.y = TOPO
  const conta = new Container({ visible: false })
  const numero = new Text({ text: '', resolution: 4, style: { fontFamily: 'Patrick Hand', fontSize: 15, fill: 0x1c1440 } })
  numero.anchor.set(0.5)
  conta.addChild(new Graphics().circle(0, 0, 11).fill(0x160f30).circle(0, 0, 9).fill(0xffc23c), numero)
  conta.position.y = TOPO - 4
  raiz.addChild(sombra, corpo, seta, conta)
  return {
    raiz,
    poe({ x, y, ordem }: Lugar) {
      raiz.position.set(x, y + 3)
      raiz.zIndex = ordem
    },
    /** `pulo` vai de 0 a 1; `lado` vira o boneco para onde anda. */
    gesto(pulo: number, lado: number) {
      corpo.y = -pulo * 9
      corpo.rotation = Math.sin(pulo * Math.PI) * 0.09 * lado
      sombra.scale.set(1 - pulo * 0.25)
      corpo.scale.x = TAMANHO * (lado < 0 ? -1 : 1)
    },
    /** Casas que faltam andar; nulo esconde. */
    falta(n: number | null) {
      conta.visible = n !== null
      numero.text = String(n ?? '')
    },
    vez(sim: boolean) {
      seta.visible = sim
    },
    vive(t: number, fase: number) {
      if (seta.visible) seta.y = TOPO + Math.sin(t * 4) * 2.4
      if (!conta.visible) corpo.scale.y = TAMANHO * (1 + Math.sin(t * 2.4 + fase) * 0.012)
    },
  }
}
