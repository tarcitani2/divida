import { grava, le } from '../nucleo/memoria.ts'
import { abreCanais, type Canal } from './canais.ts'
import { criaTocaDiscos } from './musica/toca-discos.ts'
import { menu } from './receitas/menu.ts'
import { palco } from './receitas/palco.ts'
import { plateia } from './receitas/plateia.ts'
import { tabuleiro } from './receitas/tabuleiro.ts'
import { vinhetas } from './receitas/vinhetas.ts'
import { vozes } from './receitas/vozes.ts'
import type { Receita } from './receitas/base.ts'

/** Provisório: tudo gerado na hora. Quando houver gravação, troca-se a receita pelo arquivo, sem mexer em quem chama. */
const receitas: Record<string, Receita> = { ...menu, ...tabuleiro, ...palco, ...plateia, ...vinhetas, ...vozes }
const VOZES = /^((plateia|rato|amigo)-|murmurio)/
const PADRAO: Record<Canal, number> = { geral: 0.9, musica: 0.6, efeitos: 0.8, vozes: 0.8 }

let mesa: ReturnType<typeof abreCanais> | undefined
let discos: ReturnType<typeof criaTocaDiscos> | undefined
let abafado = false
/** o que deveria estar tocando, mesmo antes de o som ser liberado */
let faixa: string | null = null
let zona = 'centrao'
const vezes = new Map<string, number>()
const volume = (canal: Canal) => {
  const v = Number(le(`volume-${canal}`) ?? PADRAO[canal])
  return v >= 0 && v <= 1 ? v : PADRAO[canal]
}

// o navegador só libera áudio depois de um toque ou tecla
function acorda() {
  if (!mesa) {
    mesa = abreCanais(new AudioContext())
    for (const canal of Object.keys(PADRAO) as Canal[]) mesa.volume(canal, canal === 'geral' && le('mudo') === 'sim' ? 0 : volume(canal))
    mesa.abafa(abafado)
    discos = criaTocaDiscos(mesa)
    discos.zona(zona)
    discos.toca(faixa)
  }
  if (mesa.ctx.state !== 'running') void mesa.ctx.resume()
}
for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, acorda, { capture: true, passive: true })
document.addEventListener('visibilitychange', () => {
  if (mesa) void (document.hidden ? mesa.ctx.suspend() : mesa.ctx.resume())
})

/** Porta única do som. Evento sem receita fica mudo e avisa uma vez. */
export const som = {
  /** `peso` muda volume e tom; `x` vai de -1, esquerda, a 1, direita. */
  toca(evento: string, { peso = 0.5, x = 0, timbre = 0.5 }: { peso?: number; x?: number; timbre?: number } = {}) {
    const n = (vezes.get(evento) ?? 0) + 1
    vezes.set(evento, n)
    const receita = receitas[evento]
    if (!receita) return void (n === 1 && console.info(`Som ainda sem receita: ${evento}`))
    if (!mesa || mesa.ctx.state !== 'running') return
    const { ctx, canais, ruido } = mesa
    const lado = new StereoPannerNode(ctx, { pan: Math.max(-1, Math.min(1, x)) * 0.7 })
    lado.connect(canais[VOZES.test(evento) ? 'vozes' : 'efeitos'])
    receita({ ctx, saida: lado, t: ctx.currentTime + 0.004, n, tom: 1 + (Math.random() - 0.5) * 0.12, peso, timbre, ruido })
    setTimeout(() => lado.disconnect(), 4000)
  },
  /** Troca a faixa de fundo. A mesma de novo não recomeça; nulo silencia. */
  musica(id: string | null) {
    faixa = id
    discos?.toca(id)
  },
  /** A zona da ilha muda os instrumentos, sem cortar a música. */
  zona(z: string) {
    zona = z
    discos?.zona(z)
  },
  abafa(sim: boolean) {
    abafado = sim
    mesa?.abafa(sim)
  },
  abreEspaco: (dB: number, volta: number) => mesa?.abreEspaco(dB, volta),
  volume,
  mudo: () => le('mudo') === 'sim',
  /** Liga e desliga tudo, sem mexer nos volumes escolhidos. */
  cala(sim: boolean) {
    grava('mudo', sim ? 'sim' : 'nao')
    mesa?.volume('geral', sim ? 0 : volume('geral'))
  },
  mudaVolume(canal: Canal, valor: number) {
    grava(`volume-${canal}`, String(valor))
    if (canal !== 'geral' || !som.mudo()) mesa?.volume(canal, valor)
  },
}
