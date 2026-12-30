import { Container, Graphics, Sprite, Text, type Spritesheet, type Texture } from 'pixi.js'
import type { Cara } from '../../contratos/turma.ts'
import { ALTURA, criaBoneco } from '../personagens/boneco.ts'
import { reacao } from '../personagens/jeitos.ts'
import type { Lugar } from './ilha.ts'

const TAMANHO = 0.53
const TOPO = -ALTURA * TAMANHO - 7
/** Segundos: de quanto em quanto tempo quem está na vez acena, por quanto tempo, e a reação ao resultado. */
const [RITMO, ACENO, REAGE] = [7, 2.4, 2.6]

/** Um boneco no mapa: sombra, corpo e o que aparece em cima da cabeça. */
export function criaPeao(pecas: Spritesheet, textura: (id: string, cara: Cara) => Texture, id: string, atraso: number) {
  const raiz = new Container()
  const sombra = new Graphics().ellipse(0, 0, 13, 4.6).fill({ color: 0x0c0628, alpha: 0.5 })
  const boneco = criaBoneco(id, textura)
  const corpo = new Container({ scale: TAMANHO, children: [boneco.raiz] })
  const seta = new Sprite(pecas.textures['mapa-seta'])
  const conta = new Container({ visible: false })
  const numero = new Text({ text: '', resolution: 4, style: { fontFamily: 'Patrick Hand', fontSize: 15, fill: 0x1c1440 } })
  numero.anchor.set(0.5)
  conta.addChild(new Graphics().circle(0, 0, 11).fill(0x160f30).circle(0, 0, 9).fill(0xffc23c), numero)
  conta.position.y = TOPO - 4
  raiz.addChild(sombra, corpo, seta, conta)
  let t = atraso
  let andando = false
  let reagindo = 0
  return {
    raiz,
    poe({ x, y, ordem }: Lugar) {
      raiz.position.set(x, y + 3)
      raiz.zIndex = ordem
    },
    /** `pulo` vai de 0 a 1; `lado` vira o boneco para onde anda. */
    pula(pulo: number, lado: number) {
      corpo.y = -pulo * 9
      sombra.scale.set(1 - pulo * 0.25)
      corpo.scale.x = lado < 0 ? -TAMANHO : TAMANHO
    },
    /** Casas que faltam andar; nulo para de andar. */
    falta(n: number | null) {
      andando = n !== null
      conta.visible = andando
      numero.text = String(n ?? '')
    },
    segura: boneco.segura,
    pousa: () => boneco.pancada(1.1),
    vez(sim: boolean) {
      seta.visible = sim
      if (sim) t = 0
    },
    reage(valor: number) {
      reagindo = REAGE
      boneco.faz(reacao(id, valor))
      boneco.pancada(valor < 0 ? 2.4 : -1.6)
    },
    vive(segundos: number) {
      t += segundos
      reagindo -= segundos
      if (seta.visible) seta.y = TOPO + Math.sin(t * 4) * 2.4
      if (andando) boneco.faz('anda')
      else if (reagindo <= 0) boneco.faz(seta.visible && t % RITMO < ACENO ? 'acena' : 'parado')
      boneco.atualiza(segundos)
    },
  }
}
