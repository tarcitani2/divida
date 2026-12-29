import { Graphics, Sprite } from 'pixi.js'
import type { VistaOnibus } from '../../contratos/minigame.ts'
import type { Jogo } from './jogo.ts'

export const onibus: Jogo<VistaOnibus> = {
  id: 'onibus',
  nome: 'Pega o ônibus',
  explica: 'Segure para correr e solte para respirar. Fôlego no vermelho é tombo.',
  botoes: [{ gesto: 'aperta', texto: 'Corre!' }],
  cenario: {
    id: 'onibus',
    camadas: [
      { peca: 'ceu-noite', plano: 'fundo', x: 0, y: 0 },
      { peca: 'morros-longe', plano: 'longe', x: 0, y: 236 },
      ...['sobrado', 'padaria', 'predio-janelas', 'padaria', 'sobrado', 'predio-janelas', 'padaria'].map((peca, i) => ({ peca, plano: 'lados', x: -280 + i * 158, y: 366 })),
      { peca: 'rua', plano: 'chao', x: 0, y: 348 },
    ],
  },
  demonstra: (t) => (t % 2.6 < 1.7 ? 'corre' : t % 2.6 < 2.2 ? 'cai' : 'tonto'),
  monta({ peca, pessoas, raiz, largura, toca }) {
    const n = pessoas.length
    const tamanho = n > 8 ? 0.78 : n > 5 ? 0.95 : 1.1
    const raia = (i: number) => 378 + (i / Math.max(1, n - 1)) * 78
    const carro = new Sprite(peca('onibus'))
    const ponto = largura - 160
    carro.zIndex = 385
    const barras = new Graphics()
    barras.zIndex = 999
    raiz.addChild(carro, barras)
    // a tela recebe dez posições por segundo; o olho quer sessenta
    const visto = pessoas.map(() => 0)
    const subiu = pessoas.map(() => -1)
    let caidos = 0
    return {
      atualiza(vista, t, dt, fim) {
        const parte = fim > 1.5 ? (fim - 1.5) ** 2 * 420 : 0
        carro.position.set(ponto + parte, 408 + Math.sin(t * 19) * (vista ? 1.2 : 0.4))
        barras.clear()
        let noChao = 0
        let vagas = 0
        pessoas.forEach(({ id, boneco, minha }, i) => {
          const c = vista?.corredores.find((x) => x.id === id)
          const alvo = c?.pos ?? 0
          visto[i]! += (alvo - visto[i]!) * Math.min(1, dt * 9)
          boneco.raiz.scale.set(tamanho)
          if (c?.chegou) {
            if (subiu[i]! < 0) {
              subiu[i] = t
              toca('apito')
            }
            // vai de carona no teto
            const k = Math.min(1, (t - subiu[i]!) / 0.5)
            const vaga = { x: carro.x - 104 + vagas++ * (210 / Math.max(3, n - 1)), y: carro.y - 122 }
            const porta = largura - 232
            boneco.raiz.position.set(porta + (vaga.x - porta) * k, raia(i) + (vaga.y - raia(i)) * k - Math.sin(k * Math.PI) * 60)
            boneco.raiz.zIndex = 380
            boneco.faz(k < 1 ? 'cima' : i % 2 ? 'acena' : 'comemora', 'riso')
            return
          }
          const x = 96 - i * (60 / n) + visto[i]! * (largura - 328)
          boneco.raiz.position.set(x, raia(i))
          boneco.raiz.zIndex = raia(i)
          if (c?.caido) noChao++
          boneco.faz(c?.caido ? 'caido' : fim >= 0 ? 'desespero' : vista ? 'anda' : 'torce', c?.corre ? 'oh' : undefined)
          if (!c || !minha || fim >= 0) return
          const y = raia(i) - 121 * tamanho - 12
          barras.rect(x - 24, y - 1, 48, 9).fill(0x160f30).rect(x - 22, y + 1, 44 * c.folego, 5).fill(c.folego > 0.78 ? 0xe2434b : c.folego > 0.5 ? 0xffc23c : 0x59c27a)
        })
        if (noChao > caidos) toca('pancada-mole')
        caidos = noChao
      },
    }
  },
}
