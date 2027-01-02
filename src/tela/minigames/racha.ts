import { Container, Sprite, Text } from 'pixi.js'
import type { VistaRacha } from '../../contratos/minigame.ts'
import type { Jogo } from './jogo.ts'

export const racha: Jogo<VistaRacha> = {
  id: 'racha',
  nome: 'Racha a conta',
  explica: 'Escolha em segredo. O garçom sempre pega um fujão. Se todo mundo fugir, todo mundo paga.',
  botoes: [{ gesto: 'pagar', texto: 'Pagar' }, { gesto: 'fugir', texto: 'Fugir' }],
  cenario: {
    id: 'racha',
    camadas: [
      { peca: 'ceu-noite', plano: 'fundo', x: 0, y: 0 },
      { peca: 'morros-longe', plano: 'longe', x: 0, y: 206 },
      ...['sobrado', 'predio-janelas', 'sobrado', 'predio-janelas'].map((peca, i) => ({ peca, plano: 'lados', x: [-230, -90, 490, 630][i]!, y: 350 })),
      { peca: 'loja-toldo', plano: 'meio', x: 0, y: 42 },
      { peca: 'rua', plano: 'chao', x: 0, y: 342 },
    ],
  },
  largura: (n) => (n > 5 ? 560 : 410),
  demonstra: (t) => (t % 2.4 < 1.2 ? 'acena' : 'corre'),
  monta({ peca, pessoas, raiz, largura, toca }) {
    const n = pessoas.length
    const tamanho = n > 8 ? 1 : 1.25
    const vao = Math.min(100, (largura - 90) / n)
    const casa = (i: number) => largura / 2 + (i - (n - 1) / 2) * vao
    const quantas = Math.max(1, Math.round((vao * n) / 170))
    const mesas = Array.from({ length: quantas }, (_, i) => {
      const s = new Sprite(peca('mesa'))
      s.position.set(largura / 2 + (i - (quantas - 1) / 2) * 172, 442)
      s.zIndex = 700
      raiz.addChild(s)
      return s
    })
    const conta = new Sprite(peca('conta'))
    conta.zIndex = 710
    conta.scale.set(0.8)
    raiz.addChild(conta)
    const selos = pessoas.map((_, i) => {
      const texto = new Text({ text: '?', resolution: 3, style: { fontFamily: 'Patrick Hand', fontSize: 30, fill: 0xffc23c, stroke: { color: 0x160f30, width: 7, join: 'round' } } })
      texto.anchor.set(0.5)
      const c = new Container({ children: [texto], x: casa(i), y: 428 - 121 * tamanho - 22, zIndex: 720 })
      raiz.addChild(c)
      return { c, texto }
    })
    let revelou = -1
    let prontos = 0
    return {
      // mesa cheia no celular: os nomes se alternam em duas alturas
      nome: (i) => (vao < 50 && i % 2 ? 15 : 3),
      atualiza(vista, t) {
        const fim = vista?.revelado
        if (fim && revelou < 0) {
          revelou = t
          toca('prato')
          toca(Object.values(fim).includes('pagou') ? 'plateia-riso' : 'plateia-ooh')
        }
        if ((vista?.prontos.length ?? 0) > prontos) toca('carimbo')
        prontos = vista?.prontos.length ?? 0
        const s = revelou < 0 ? 0 : t - revelou
        // pende da toalha, no vão entre duas pessoas: nunca na frente de um rosto
        conta.position.set(largura / 2 + (n % 2 ? vao / 2 : 0) + Math.sin(t * 1.3) * 3, 414)
        conta.rotation = Math.sin(t * 2) * 0.05
        mesas.forEach((m, i) => (m.y = 442 + (fim ? Math.abs(Math.sin(s * 14 + i)) * -5 * Math.exp(-s * 2) : 0)))
        pessoas.forEach(({ id, boneco }, i) => {
          const r = fim?.[id]
          const pronto = vista?.prontos.includes(id)
          const lado = casa(i) < largura / 2 ? -1 : 1
          const foge = r === 'fugiu' ? Math.max(0, s - 0.5) * 330 * lado : r === 'pego' ? Math.min(30, s * 90) * lado : 0
          boneco.raiz.position.set(casa(i) + foge, 428 - (r === 'fugiu' && s > 0.5 ? Math.abs(Math.sin(s * 12)) * 12 : 0))
          boneco.raiz.scale.set(lado > 0 && r === 'fugiu' ? tamanho : casa(i) > largura / 2 ? -tamanho : tamanho, tamanho)
          boneco.raiz.zIndex = r === 'fugiu' && s > 0.5 ? 750 : 400
          boneco.faz(r === 'fugiu' ? 'anda' : r === 'pego' ? 'desespero' : r === 'pagou' ? 'ombros' : pronto ? 'zoa' : 'pensa', r === 'fugiu' ? 'riso' : r === 'pego' ? 'oh' : undefined)
          const { c, texto } = selos[i]!
          c.visible = !!vista && r !== 'fugiu'
          texto.text = r === 'pego' ? 'Peguei!' : r === 'pagou' ? 'pagou' : pronto ? 'ok' : '…'
          texto.style.fill = r === 'pego' ? 0xff8a8a : pronto ? 0x7be0a0 : 0xffc23c
          c.scale.set((1 + Math.sin(t * 5 + i) * 0.04) * Math.min(1, (vao - 6) / texto.width))
        })
      },
    }
  },
}
