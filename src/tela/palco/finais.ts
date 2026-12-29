import { Container, Sprite, type Texture } from 'pixi.js'

export type Final = 'neutro' | 'zoado' | 'ajudado'
type Ponto = { x: number; y: number }

/** O que a plateia joga no palco depois da virada. `k` são os segundos desde ela. */
export function criaFinal(final: Final, peca: (id: string) => Texture, alvo: Ponto, maos: Ponto[], esquerda: number, direita: number) {
  const raiz = new Container()
  const poe = (id: string) => {
    const s = new Sprite(peca(id))
    raiz.addChild(s)
    return s
  }
  if (final === 'zoado') {
    const tomates = Array.from({ length: 9 }, (_, n) => ({ s: poe('tomate'), de: maos[n % maos.length] ?? { x: 200, y: 480 }, x: alvo.x - 55 + ((n * 47) % 110), y: 250 + ((n * 61) % 110), caiu: false }))
    return {
      raiz,
      atualiza(k: number) {
        tomates.forEach((o, n) => {
          const f = Math.max(0, k * 1.6 - n * 0.13)
          o.s.visible = f > 0
          if (f < 1) {
            o.s.position.set(o.de.x + (o.x - o.de.x) * f, o.de.y + (o.y - o.de.y) * f - Math.sin(f * Math.PI) * 70)
            o.s.rotation = f * 9
          } else {
            if (!o.caiu) o.s.texture = peca(`tomate-estourado-${(n % 3) + 1}`)
            o.caiu = true
            o.s.position.set(o.x, o.y + Math.min(14, (f - 1) * 5))
            o.s.rotation = n
          }
        })
      },
    }
  }
  if (final === 'ajudado') {
    const papeis = Array.from({ length: Math.round((direita - esquerda) / 9) }, (_, n) => ({ s: poe(`confete-${(n % 6) + 1}`), n }))
    return {
      raiz,
      atualiza(k: number) {
        for (const { s, n } of papeis) {
          s.position.set(esquerda + ((n * 83.7) % (direita - esquerda)) + Math.sin(k * 3 + n) * 6, ((k * 95 + n * 41) % 520) - 40)
          s.rotation = k * 2 + n
          s.scale.x = Math.cos(k * 3.5 + n)
          s.alpha = Math.min(1, k * 3)
        }
      },
    }
  }
  const grilos = [[54, 1], [330, -1]].map(([x, lado]) => {
    const s = poe('grilo')
    s.position.x = x!
    s.scale.set(1.15 * lado!, 1.15)
    return s
  })
  return {
    raiz,
    atualiza: (k: number) => grilos.forEach((s, n) => s.position.set(s.x, 396 - Math.abs(Math.sin(k * 4 + n * 2)) * 14)),
  }
}
