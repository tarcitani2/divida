import { Container, Sprite } from 'pixi.js'
import type { VistaBatata } from '../../contratos/minigame.ts'
import { ALTURA } from '../personagens/boneco.ts'
import type { NomeDaPose } from '../personagens/poses/index.ts'
import type { Jogo } from './jogo.ts'

const VOO = 0.24

export const batata: Jogo<VistaBatata> = {
  id: 'batata',
  nome: 'Batata quente',
  explica: 'A batata chegou? Aperte para jogar no vizinho. Apertou antes da hora, a mão trava.',
  botoes: [{ gesto: 'aperta', texto: 'Joga!' }],
  cenario: {
    id: 'batata',
    camadas: [
      { peca: 'sala-roxa', plano: 'fundo', x: 0, y: 0 },
      ...[-240, 82, 318, 640].map((x, i) => ({ peca: 'quadro', plano: 'parede', x, y: 120 + (i % 2) * 14 })),
    ],
  },
  largura: (n) => (n > 6 ? 560 : 400),
  demonstra: (t) => (t % 1.6 < 0.8 ? 'ergue' : 'acena'),
  monta({ peca, pessoas, raiz, largura, toca }) {
    const n = pessoas.length
    const tamanho = n > 8 ? 0.95 : n > 5 ? 1.1 : 1.3
    // roda em volta do palco: quem está atrás fica mais alto e menor. O quarto de passo evita um na frente do outro
    // dividida pela largura, e não pelo ângulo: as pontas da roda não se amontoam
    const lugares = pessoas.map((_, i) => {
      const u = i / n + (n % 2 ? 0 : 1 / (4 * n))
      const q = u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4
      const atras = u < 0.25 || u > 0.75
      return { x: largura / 2 + q * Math.min(440, largura / 2 - 74), y: 380 + (atras ? -54 : 54) * Math.sqrt(1 - q * q) }
    })
    pessoas.forEach(({ boneco }, i) => {
      const { x, y } = lugares[i]!
      const k = tamanho * (0.86 + ((y - 316) / 112) * 0.2)
      boneco.raiz.position.set(x, y)
      boneco.raiz.scale.set(x > largura / 2 + 4 ? -k : k, k)
      boneco.raiz.zIndex = y
    })
    const faisca = new Sprite(peca('faisca'))
    const bomba = new Container({ children: [new Sprite(peca('bomba')), faisca] })
    const estouro = new Sprite(peca('estouro'))
    estouro.zIndex = 900
    bomba.zIndex = 800
    faisca.position.set(24, -40)
    raiz.addChild(bomba, estouro)
    let dono = -1
    let de = { x: largura / 2, y: 60 }
    let saiu = 0
    let acesa = 0
    let fora = 0
    let bum = -9
    const cabeca = (i: number) => ({ x: lugares[i]!.x, y: lugares[i]!.y - ALTURA * tamanho - 26 })
    return {
      atualiza(vista, t, _dt, fim) {
        const qual = vista?.dono ? pessoas.findIndex((p) => p.id === vista.dono) : -1
        if (vista && vista.fora.length > fora) {
          fora = vista.fora.length
          bum = t
          const onde = cabeca(pessoas.findIndex((p) => p.id === vista.fora.at(-1)))
          estouro.position.set(onde.x, onde.y + 50)
          toca('martelada')
          toca('amigo-dor', vista.fora.at(-1))
        }
        if (qual >= 0 && qual !== dono) {
          if (dono < 0) acesa = t
          else toca('elastico-volta')
          de = { x: bomba.x, y: bomba.y }
          saiu = t
        }
        dono = qual
        bomba.visible = dono >= 0
        if (dono >= 0) {
          const ate = cabeca(dono)
          const k = Math.min(1, (t - saiu) / VOO)
          const medo = Math.min(1, (t - acesa) / 5)
          bomba.position.set(de.x + (ate.x - de.x) * k + Math.sin(t * 47) * medo * 3, de.y + (ate.y - de.y) * k - Math.sin(k * Math.PI) * 60)
          bomba.rotation = k < 1 ? k * 6.28 : Math.sin(t * 23) * (0.04 + medo * 0.12)
          bomba.scale.set(1 + Math.max(0, Math.sin(t * (6 + medo * 12))) * medo * 0.16)
          faisca.rotation = t * 9
          faisca.scale.set(0.8 + Math.sin(t * 31) * 0.3)
        }
        const s = t - bum
        estouro.visible = s < 0.7
        estouro.scale.set(1.3 * (1 - Math.exp(-s * 14)))
        estouro.alpha = Math.min(1, (0.7 - s) * 4)
        for (const [i, { id, boneco }] of pessoas.entries()) {
          const caiu = vista?.fora.includes(id)
          const pose: NomeDaPose = caiu ? 'murcho' : fim >= 0 ? 'comemora' : i === dono ? 'desespero' : vista?.travados.includes(id) ? 'ombros' : dono >= 0 ? 'torce' : 'parado'
          boneco.faz(pose, caiu ? 'triste' : undefined)
          boneco.raiz.tint = caiu ? 0x8a7a9a : 0xffffff
        }
      },
    }
  },
}
