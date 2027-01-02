import { Container, Graphics } from 'pixi.js'
import { corpoDe } from '../personagens/elenco.ts'
import { criaAssento, type Humor } from './assento.ts'

/** A fileira do fosso: todos os jogadores, com a cadeira de quem está em cena vazia. */
export function criaPlateia(jogadores: string[], ator: string) {
  const raiz = new Container()
  const g = new Graphics()
  raiz.addChild(g)
  const assentos = jogadores.map((id, i) => ({ id, ...criaAssento(id === ator ? null : corpoDe(id).nuca, i) }))
  const publico = assentos.filter((a) => a.id !== ator)
  let rodizio = 0
  let k = 1
  return {
    raiz,
    publico,
    escala: () => k,
    /** Alguém apertou: mexe o assento da pessoa, ou o próximo do rodízio se a tela é dividida. */
    toque(id: string | null) {
      const quem = publico.find((a) => a.id === id) ?? publico[rodizio++ % publico.length]
      quem?.toque()
    },
    atualiza(t: number, segundos: number, humor: Humor, w: number, h: number, alvo: number) {
      // deitada, as pontas são de Zoar e Ajudar; em pé, os botões ficam em cima e a fileira usa a largura toda
      const passo = Math.min(150 * (h / 720), (w - (w > h ? h / 2 : 60)) / assentos.length)
      k = Math.min(1.12 * (h / 720), passo / 66, w / 700)
      g.clear()
      assentos.forEach((a, i) => {
        a.em.x = w / 2 + (i - (assentos.length - 1) / 2) * passo
        a.em.y = h - 4 * k
        a.desenha(g, k, humor, t, segundos, Math.max(-1, Math.min(1, (alvo - a.em.x) / (w / 2))))
      })
    },
  }
}
