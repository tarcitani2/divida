import { Sprite, Texture } from 'pixi.js'
import { criaRato, type TipoDeRato } from '../ratos/rato.ts'
import type { PoseDoRato } from '../ratos/poses.ts'

type Ato = [pose: PoseDoRato, x: number, y: number, lado?: 1 | -1] | null
const NITIDEZ = 1.6
const ESCALA = 1.3
const entre = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)))

/** Puxa a corda, o cenário pesa mais que ele, sobe voando e despenca. */
const foguete = (X: number, Y: number, foge: 1 | -1) => (t: number): Ato => {
  if (t < -1.15) return ['puxa', X, Y]
  if (t < -0.45) return ['voa', X, Y - ((t + 1.15) / 0.7) ** 2 * 470]
  if (t < 0.1) return null
  if (t < 0.5) return ['voa', X, Y - (1 - entre(t, 0.1, 0.5) ** 2) * 430, -1]
  if (t < 1.15) return ['amassa', X, Y]
  if (t < 1.8) return ['tonto', X, Y]
  return ['corre', X + (t - 1.8) * 190 * foge, Y, foge]
}
/** Empurra um móvel, tropeça, escorrega e sai como se nada fosse. */
const empurrador = (X: number, Y: number, foge: 1 | -1) => (t: number): Ato => {
  if (t < -0.4) return ['empurra', X - (t + 0.4) * 110, Y, -1]
  if (t < 0.75) return ['cai', X - entre(t, -0.4, 0) * 40, Y, -1]
  if (t < 1.4) return ['tonto', X - 40, Y]
  return ['corre', X - 40 + (t - 1.4) * 190 * foge, Y, foge]
}
/** Ergue a parede com orgulho até ela cair em cima. */
const halterofilista = (X: number, Y: number, foge: 1 | -1) => (t: number): Ato => {
  if (t < -0.3) return [t < -1.5 ? 'acena' : 'ergue', X, Y]
  if (t < 0.8) return ['amassa', X, Y]
  if (t < 1.5) return ['tonto', X, Y]
  return ['corre', X + (t - 1.5) * 190 * foge, Y, foge]
}
const martelo = (X: number, Y: number, foge: 1 | -1) => (t: number): Ato => (t < 0.2 ? ['martela', X, Y] : ['corre', X + (t - 0.2) * 210 * foge, Y, foge])

/** Combinações: um desastre principal por cena, e os outros cumprem tabela. */
const EQUIPES: ((t: number) => Ato)[][] = [
  [halterofilista(346, 392, 1), martelo(258, 352, -1), foguete(176, 432, -1)],
  [martelo(60, 412, -1), foguete(292, 412, 1), empurrador(212, 418, -1)],
  [halterofilista(154, 406, 1), martelo(250, 412, -1), empurrador(320, 410, -1)],
]
/** No fim, dois vêm limpar a bagunça. */
const limpeza = (t: number, esquerda: number): Ato[] => {
  const d = t - 6.4
  if (d < 0) return []
  return [d < 1.2 ? ['varre', esquerda + 40 + d * 130, 418] : ['cai', esquerda + 200 + entre(d, 1.2, 1.7) * 70, 420, -1], ['corre', esquerda - 30 + d * 130, 420]]
}

/** Os ratos são desenhados num quadro só, que vira uma camada do palco. */
export function criaEquipe(semente: number, esquerda: number, direita: number) {
  const tela = document.createElement('canvas')
  tela.width = Math.ceil((direita - esquerda) * NITIDEZ)
  tela.height = 480 * NITIDEZ
  const g = tela.getContext('2d')!
  const textura = Texture.from(tela)
  const raiz = new Sprite(textura)
  raiz.position.x = esquerda
  raiz.scale.set(1 / NITIDEZ)
  const ratos = ([0, 1, 2] as TipoDeRato[]).map(criaRato)
  const atos = EQUIPES[semente % EQUIPES.length]!
  return {
    raiz,
    /** `t` é o tempo da cena: negativo na montagem. */
    atualiza(t: number, segundos: number, limpa: boolean) {
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, tela.width, tela.height)
      g.setTransform(NITIDEZ, 0, 0, NITIDEZ, -esquerda * NITIDEZ, 0)
      const lista = t < 4 ? atos.map((a) => a(t)) : limpa ? limpeza(t, esquerda) : []
      lista.forEach((ato, i) => {
        if (!ato || ato[1] < esquerda - 60 || ato[1] > direita + 60) return
        const [pose, x, y, lado = 1] = ato
        if (pose === 'puxa') corda(g, x + 14, y - 38)
        ratos[i]!.desenha(g, x, y, ESCALA, pose, t + 10, segundos, { lado })
      })
      textura.source.update()
    },
    desmonta: () => textura.destroy(true),
  }
}

function corda(g: CanvasRenderingContext2D, x: number, y: number) {
  for (const [cor, w] of [['#160f30', 4], ['#ffe2a0', 2]] as const) {
    Object.assign(g, { strokeStyle: cor, lineWidth: w })
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x, y)
    g.stroke()
  }
}
