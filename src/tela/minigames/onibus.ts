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
  largura: (n) => (n > 6 ? 560 : 480),
  demonstra: (t) => (t % 2.6 < 1.7 ? 'corre' : t % 2.6 < 2.2 ? 'cai' : 'tonto'),
  monta({ peca, pessoas, raiz, largura, toca }) {
    const n = pessoas.length
    const tamanho = n > 8 ? 0.78 : n > 5 ? 0.95 : 1.1
    // em filas de quatro, desencontradas: mesmo empatados, todo rosto e todo nome aparecem
    const filas = Math.ceil(n / 4)
    const fila = (i: number) => Math.floor(i / 4)
    const passo = Math.max(46, Math.min(66, largura * 0.06))
    const raia = (i: number) => 444 - (filas - 1 - fila(i)) * 32 - (i % 4) * 4
    const beira = 64
    const largada = (i: number) => beira + ((i % 4) + (fila(i) % 2) / 2) * passo
    const pista = largura - 232 - (beira + 3.5 * passo)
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
      // com três filas, o nome da fila de trás cairia no rosto da fila da frente
      nome: (i) => (filas > 2 && fila(i) === 0 ? -(121 * tamanho + 40) : 3),
      atualiza(vista, t, dt, fim) {
        const parte = fim > 1.5 ? (fim - 1.5) ** 2 * 420 : 0
        carro.position.set(ponto + parte, 408 + Math.sin(t * 19) * (vista ? 1.2 : 0.4))
        barras.clear()
        let noChao = 0
        let vagas = 0
        const vao = Math.min(62, 236 / Math.max(1, (vista?.corredores.filter((c) => c.chegou).length ?? 1) - 1))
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
            const vaga = { x: carro.x - 118 + vagas++ * vao, y: carro.y - 122 }
            const porta = largada(i) + pista
            boneco.raiz.position.set(porta + (vaga.x - porta) * k, raia(i) + (vaga.y - raia(i)) * k - Math.sin(k * Math.PI) * 60)
            boneco.raiz.zIndex = 380
            boneco.faz(k < 1 ? 'cima' : i % 2 ? 'acena' : 'comemora', 'riso')
            return
          }
          const x = largada(i) + visto[i]! * pista
          boneco.raiz.position.set(x, raia(i))
          boneco.raiz.zIndex = raia(i)
          if (c?.caido) noChao++
          boneco.faz(c?.caido ? 'caido' : fim >= 0 ? 'desespero' : vista ? 'anda' : 'torce', c?.corre ? 'oh' : undefined)
          if (!c || !minha || fim >= 0) return
          const y = raia(i) - 121 * tamanho - 12
          const l = Math.min(48, passo - 8)
          barras.rect(x - l / 2, y - 3, l, 14).fill(0x160f30).rect(x - l / 2 + 2, y - 1, (l - 4) * c.folego, 10).fill(c.folego > 0.78 ? 0xe2434b : c.folego > 0.5 ? 0xffc23c : 0x59c27a)
        })
        if (noChao > caidos) toca('pancada-mole')
        caidos = noChao
      },
    }
  },
}
