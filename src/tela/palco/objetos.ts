import { Container, Sprite, type Texture } from 'pixi.js'
import type { Objeto } from '../../contratos/conteudo.ts'
import { movimentos } from './movimentos/index.ts'
import type { Movimento } from './movimentos/movimento.ts'

/** Sem movimento próprio: só balança como papel pendurado e entra na montagem. */
const parado: Movimento = (_, { x, y, t, tranco }) => ({ x, y, giro: Math.sin(t + x) * 0.008 + tranco * 0.03 })

/** Os objetos do JSON. Sem movimento, ficam atrás do ator; com movimento, na frente. */
export function montaObjetos(lista: Objeto[], peca: (id: string) => Texture) {
  const atras = new Container()
  const frente = new Container()
  const pecas = lista.map((o) => {
    const move = o.movimento ? movimentos[o.movimento] : parado
    if (!move) throw new Error(`Movimento "${o.movimento}" não existe`)
    const corpo = new Sprite(peca(o.peca))
    const rodas = o.rodas.map((r) => {
      const roda = new Sprite(peca(r.peca))
      roda.position.set(r.x, r.y)
      return roda
    })
    const s = new Container({ children: [corpo, ...rodas] })
    ;(o.movimento ? frente : atras).addChild(s)
    return { o, s, corpo, rodas, move }
  })
  return {
    atras,
    frente,
    leva: lista.some((o) => o.leva),
    /** Devolve onde fica o ator, se algum objeto o leva dentro. */
    atualiza(t: number, p: number, falta: number, tranco: number, mao: { x: number; y: number }, esquerda: number, direita: number, virou: boolean) {
      let ator: { x: number; y: number } | null = null
      for (const { o, s, corpo, rodas, move } of pecas) {
        const q = move(p, { x: o.x ?? 200, y: o.y ?? 404, esquerda, direita, tranco, t, mao })
        s.position.set(q.x + (o.movimento ? 0 : falta * 220), q.y)
        s.rotation = q.giro ?? 0
        s.scale.set((q.sx ?? 1) * o.escala, (q.sy ?? 1) * o.escala)
        s.alpha = q.alfa ?? 1
        if (virou && o.depois) corpo.texture = peca(o.depois)
        for (const r of rodas) r.rotation = q.x / 26
        if (o.leva) ator = { x: q.x + o.leva.x, y: q.y + o.leva.y }
      }
      return ator
    },
  }
}
