import { Container, Sprite, type Texture } from 'pixi.js'
import type { Cena } from '../../contratos/conteudo.ts'

type Peca = (id: string) => Texture
/** Como cada plano se comporta: quanto balança e de onde entra na montagem. */
const PLANOS: Record<string, { vai: number; giro: number; entra: number }> = {
  fundo: { vai: 0, giro: 0, entra: 0 },
  ceu: { vai: 2, giro: 0.04, entra: -220 },
  longe: { vai: 3, giro: 0, entra: 170 },
  perto: { vai: -3, giro: 0, entra: 220 },
  lados: { vai: 0, giro: 0.012, entra: 260 },
  parede: { vai: 0, giro: 0.03, entra: -200 },
  chao: { vai: 0, giro: 0, entra: 0 },
  meio: { vai: 0, giro: 0.008, entra: -400 },
}
/** Estes se repetem espelhados até as bordas da tela larga. */
const REPETE = ['fundo', 'longe', 'perto']
const LARGURA = 400

export function montaCenario(cena: Pick<Cena, 'cenario'>, peca: Peca, esquerda: number, direita: number) {
  const raiz = new Container()
  const vivos = cena.cenario.camadas.flatMap((c, fase) => {
    const plano = PLANOS[c.plano]
    if (!plano) throw new Error(`Plano "${c.plano}" não existe`)
    const poe = (x: number, escala = 1) => {
      const s = new Sprite(peca(c.peca))
      s.position.set(x, c.y)
      s.scale.x = escala
      raiz.addChild(s)
      return { s, y: c.y, plano, fase }
    }
    if (c.plano === 'chao') return [poe(200 + (c.x - 200) * ((direita - esquerda) / LARGURA), (direita - esquerda + 90) / LARGURA)]
    if (!REPETE.includes(c.plano)) return [poe(c.x)]
    const lista = []
    for (let k = Math.floor(esquerda / LARGURA); k * LARGURA < direita; k++) lista.push(k % 2 ? poe((k + 1) * LARGURA - c.x, -1) : poe(k * LARGURA + c.x))
    return lista
  })
  return {
    raiz,
    /** `falta` vai de 1 a 0 enquanto os ratos montam. */
    atualiza(t: number, falta: number, tranco: number) {
      for (const { s, y, plano, fase } of vivos) {
        s.y = y + Math.sin(t * 0.9 + fase) * plano.vai + falta * plano.entra * (1 + (fase % 3) * 0.12)
        s.rotation = Math.sin(t + fase) * plano.giro + (plano.giro ? falta * (fase % 2 ? 0.2 : -0.16) + tranco * 0.05 : 0)
      }
    },
  }
}
