import { Container, Graphics, Text, type Application, type Texture } from 'pixi.js'
import type { Cara } from '../../contratos/turma.ts'
import { TEMPOS } from '../../contratos/tempos.ts'
import { montaCenario } from '../nucleo/cenario.ts'
import type { Minigame } from '../nucleo/conexao.ts'
import { criaCortina } from '../nucleo/cortina.ts'
import { enquadra } from '../nucleo/enquadra.ts'
import { comCor, el } from '../nucleo/elementos.ts'
import type { Contexto } from '../nucleo/tela.ts'
import { comSinal } from '../nucleo/texto.ts'
import { criaBoneco } from '../personagens/boneco.ts'
import { timbre } from '../personagens/jeitos.ts'
import { criaRato } from '../ratos/rato.ts'
import { som } from '../som/index.ts'
import { batata } from './batata.ts'
import { criaControles } from './controles.ts'
import { ALTURA_DA_CENA, CHAO, type Jogo } from './jogo.ts'
import { onibus } from './onibus.ts'
import { racha } from './racha.ts'
import './minigames.css'

// cada jogo só recebe a vista dele: quem garante é o `qual`
export const JOGOS = { batata, onibus, racha } as unknown as Record<Minigame['qual'], Jogo>
/** O palco encolhe e sobra embaixo o fosso, onde moram os botões. */
const PALCO = 0.8
const [FECHA, ABRE, SAI] = [0.7, 0.9, 0.35]

interface Opcoes {
  app: Application
  camada: HTMLElement
  ctx: Contexto
  peca: (id: string) => Texture
  textura: (id: string, cara: Cara) => Texture
  objeto: (id: string) => Texture | null
  /** o que o servidor já contou */
  rodada: Minigame
  aoCobrir(coberto: boolean): void
}

/** A mesa inteira joga: cortina, explicação, contagem, jogo e prêmios. */
export function abreMinigame({ app, camada, ctx, peca, textura, objeto, rodada, aoCobrir }: Opcoes) {
  const jogo = JOGOS[rodada.qual]
  const jogadores = ctx.sala.partida!.jogadores.map((j) => j.id)
  // escolha secreta é uma por tela; no modo teste, os outros da tela ficam sem escolher
  const meus = jogadores.filter((id) => ctx.sala.meus.includes(id)).slice(0, jogo.botoes.length > 1 ? 1 : 4)
  const minima = jogo.largura(jogadores.length)
  const largura = Math.max(minima, ((app.screen.width / app.screen.height) * ALTURA_DA_CENA) / PALCO)
  const cena = new Container()
  const gente = new Container({ sortableChildren: true })
  const cortina = criaCortina(peca)
  const cenario = montaCenario(jogo, peca, 200 - largura / 2, 200 + largura / 2)
  cenario.raiz.position.x = largura / 2 - 200
  cenario.atualiza(0, 0, 0)
  const pessoas = jogadores.map((id) => {
    const boneco = criaBoneco(id, textura)
    boneco.segura(objeto(id))
    gente.addChild(boneco.raiz)
    return { id, boneco, minha: meus.includes(id) }
  })
  const fosso = new Graphics()
  cena.addChild(cenario.raiz, gente, fosso)
  const ceu = new Graphics()
  ceu.visible = cena.visible = false
  app.stage.addChild(ceu, cena, cortina.raiz)
  const montado = jogo.monta({ peca, pessoas, raiz: gente, largura, toca: (e, quem) => som.toca(e, quem ? { timbre: timbre(quem) } : {}) })
  const rotulos = pessoas.map(({ id }) => {
    const e = new Text({ text: ctx.nome(id), resolution: 3, style: { fontFamily: 'Patrick Hand', fontSize: 15, fill: 0xfff6e6, stroke: { color: 0x160f30, width: 5, join: 'round' } } })
    e.anchor.set(0.5, 0)
    e.zIndex = 990
    gente.addChild(e)
    return e
  })

  const telinha = el('canvas', { width: 220, height: 200 })
  const g = telinha.getContext('2d')!
  const rato = criaRato(jogo.id === 'racha' ? 2 : jogo.id === 'onibus' ? 1 : 0)
  const contagem = el('b', { className: 'contagem' })
  const cartela = el('section', { className: 'cartela', ariaLabel: jogo.nome }, telinha, el('div', {}, el('h2', { textContent: jogo.nome }), el('p', { textContent: jogo.explica }), contagem))
  const relogio = el('div', { className: 'resta' }, el('i'))
  const controles = criaControles(jogo, meus, ctx)
  /** no fosso, quando os botões saem */
  const premios = el('ol', { className: 'premios', hidden: true, ariaLabel: 'Prêmios' })
  const painel = el('div', { className: 'minigame' }, cartela, relogio, controles.raiz, premios)
  painel.dataset.fase = 'explica'
  camada.append(painel)
  controles.libera(false)

  let atual = rodada
  let larga = performance.now() + rodada.faltam
  let t = 0
  let acabou = -1
  let coberto = false
  let ultimo = 0
  let pronto = () => {}
  const pronta = new Promise<void>((ok) => (pronto = ok))
  const cobre = (sim: boolean) => {
    if (sim === coberto) return
    coberto = sim
    ceu.visible = cena.visible = sim
    aoCobrir(sim)
    som.abafa(sim)
  }
  const conta = (a: Minigame) => {
    atual = a
    if (a.fase === 'explica') larga = performance.now() + a.faltam
    if (painel.dataset.fase === a.fase) return
    painel.dataset.fase = a.fase
    cartela.hidden = a.fase !== 'explica'
    controles.libera(a.fase === 'joga')
    if (a.fase === 'joga') {
      som.abafa(false)
      som.musica('minigame')
      som.toca('apito')
    }
    if (a.fase !== 'acabou') return
    acabou = t
    som.musica(null)
    som.toca('fanfarra')
    const contas = pessoas.map(({ id }) => ({ id, v: a.premios?.[id] ?? 0 })).sort((x, y) => y.v - x.v)
    premios.replaceChildren(...contas.map(({ id, v }) => comCor(el('li', {}, el('span', { textContent: ctx.nome(id) }), el('b', { className: v > 0 ? 'ganhou' : v < 0 ? 'perdeu' : '', textContent: v ? comSinal(v) : '—' })), ctx.cor(id))))
    premios.hidden = false
    setTimeout(pronto, TEMPOS.placar)
  }
  const suave = (k: number) => Math.max(0, Math.min(1, k)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, k)))
  const quadro = ({ deltaMS }: { deltaMS: number }) => {
    const dt = Math.min(0.05, deltaMS / 1000)
    t += dt
    const { width: w, height: h } = app.screen
    const { z, topo } = enquadra(w, h, PALCO, minima)
    cena.scale.set(z)
    cena.position.set((w - largura * z) / 2, topo)
    ceu.clear().rect(0, 0, w, h).fill(0x120c2e)
    const beira = (CHAO + 30) * z
    fosso.clear().rect(0, CHAO + 30, largura, 2000).fill(0x120c2e)
    const fim = acabou < 0 ? -1 : t - acabou
    const saida = fim - (TEMPOS.placar / 1000 - 2 * SAI)
    const aberta = saida > 0 ? (saida < SAI ? 1 - suave(saida / SAI) : suave(saida / SAI - 1)) : t < FECHA ? 1 - suave(t / FECHA) : suave((t - FECHA - 0.1) / ABRE)
    cobre(t >= FECHA && saida < SAI)
    cortina.atualiza(aberta, t, w, h, coberto ? beira : h, coberto ? 30 * z : 0)
    cortina.raiz.y = coberto ? topo : 0
    painel.style.visibility = coberto && saida < 0 ? '' : 'hidden'
    if (!coberto) return
    const { vista } = atual
    montado.atualiza(vista, t, dt, fim)
    for (const [i, { boneco }] of pessoas.entries()) {
      boneco.atualiza(dt)
      rotulos[i]!.position.set(boneco.raiz.x, boneco.raiz.y + (montado.nome?.(i) ?? 3))
      if (w > h) rotulos[i]!.scale.set(Math.max(1, 11.5 / (15 * z))) // no celular deitado, o nome para de encolher
    }
    if (atual.fase === 'explica') {
      const falta = Math.max(0, larga - performance.now())
      const n = Math.ceil(falta / 1000)
      contagem.textContent = n <= 3 ? String(n || 'Já!') : ''
      if (n <= 3 && n !== ultimo) som.toca('rufo-tum')
      ultimo = n
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, 220, 200)
      rato.desenha(g, 110, 172, 1.9, jogo.demonstra(t), t, dt)
    }
    const resta = vista && 'resta' in vista ? vista.resta : null
    relogio.hidden = atual.fase !== 'joga' || resta === null
    if (resta !== null) relogio.style.setProperty('--resta', String(resta / (jogo.id === 'onibus' ? 16 : 9)))
  }
  app.ticker.add(quadro)
  conta(rodada)
  return {
    pronta,
    conta,
    /** A partida andou sem esta tela ver o fim: não segura ninguém. */
    encerra: () => acabou < 0 && pronto(),
    desmonta() {
      if (cena.destroyed) return // a tela saiu no meio do jogo
      app.ticker.remove(quadro)
      controles.desmonta()
      painel.remove()
      ceu.destroy()
      cena.destroy({ children: true })
      cortina.raiz.destroy({ children: true })
      if (coberto) aoCobrir(false)
      som.abafa(false)
      pronto()
    },
  }
}
