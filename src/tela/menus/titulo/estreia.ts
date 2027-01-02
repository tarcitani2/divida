import { Container, Graphics, Sprite, Text, Texture, type Application } from 'pixi.js'
import { pecasDoPalco } from '../../nucleo/arte.ts'
import { montaCenario } from '../../nucleo/cenario.ts'
import { criaCortina, medidaDaMoldura, TABUAS } from '../../nucleo/cortina.ts'
import { el } from '../../nucleo/elementos.ts'
import { enquadra } from '../../nucleo/enquadra.ts'
import { criaLuz } from '../../nucleo/luz.ts'
import { abreQuadro } from '../../nucleo/quadro.ts'
import { calmo } from '../../nucleo/ritmo.ts'
import { criaBoneco } from '../../personagens/boneco.ts'
import { corDe, nomeDe, vestuario } from '../../personagens/elenco.ts'
import { timbre } from '../../personagens/jeitos.ts'
import type { NomeDaPose } from '../../personagens/poses/index.ts'
import { criaRato } from '../../ratos/rato.ts'
import { som } from '../../som/index.ts'
import { botao } from '../pecas/botao.ts'

const { sin, abs, max, min, PI } = Math
const entre = (t: number, a: number, b: number) => max(0, min(1, (t - a) / (b - a)))
const suave = (k: number) => k * k * (3 - 2 * k)

/** Em segundos: a primeira queda, o vão entre elas, quanto dura cada uma, a faixa, a luz toda e o fim. */
const T = { primeira: 0.9, vao: 0.42, queda: 0.4, faixa: 4.9, festa: 6.3, fim: 9 }
/** Com "reduzir movimento", a cena fica parada neste ponto. */
const PARADA = T.festa - 0.01
const CORDA = 100
const CHEGOU: NomeDaPose[] = ['acena', 'soco', 'zoa', 'danca', 'torce', 'aponta', 'palmas', 'ombros', 'comemora']
const RESOLUCAO = 1.5
/** Só estas pulam: quem aumenta o volume ou grava a tela não perde a festa. */
const PULAM = ['Enter', 'Escape', ' ']
/** No começo nada pula, em ms: muita gente termina o código com Enter. */
const CARENCIA = 1000

/** Os amigos estreiam: caem um a um sob a luz da própria cor, os ratos puxam a faixa e todos pulam. */
export function abreEstreia(gente: string[]) {
  const raiz = el('div', { className: 'estreia' })
  document.body.append(raiz)
  let app: Application | undefined
  let aberta = true
  let desde = Infinity
  let acaba = () => {}
  const fim = new Promise<void>((ok) => (acaba = ok))
  const fecha = () => {
    if (!aberta) return
    aberta = false
    removeEventListener('keydown', tecla, true)
    app?.destroy({ removeView: true }, { children: true })
    raiz.remove()
    acaba()
  }
  const pula = () => performance.now() - desde > CARENCIA && fecha()
  // nenhuma tecla chega à tela que está atrás
  function tecla(e: KeyboardEvent) {
    e.stopPropagation()
    if (!PULAM.includes(e.key) || e.ctrlKey || e.altKey || e.metaKey) return
    e.preventDefault()
    if (!e.repeat) pula()
  }
  addEventListener('keydown', tecla, true)
  raiz.addEventListener('click', pula) // e não ao encostar: soltar o dedo apertaria o botão de trás

  const abre = async () => {
    const [quadro, peca, textura] = await Promise.all([abreQuadro(raiz, 'SZ Boys liberados! Os amigos entraram no elenco.'), pecasDoPalco(), vestuario(gente)])
    if (!aberta) return quadro.destroy({ removeView: true }, { children: true })
    app = quadro
    desde = performance.now()
    if (calmo) {
      const segue = botao('Continuar', pula)
      raiz.append(segue)
      segue.focus()
    }
    encena(quadro, peca, textura, gente, raiz, fecha)
  }
  void abre().catch((erro) => {
    console.error(erro) // sem a festa, os amigos entram do mesmo jeito
    fecha()
  })
  return { fim, fecha }
}

function encena(app: Application, peca: (id: string) => Texture, textura: Awaited<ReturnType<typeof vestuario>>, gente: string[], raiz: HTMLElement, fecha: () => void) {
  const cena = new Container()
  const ceu = montaCenario({ cenario: { id: 'estreia', camadas: [{ peca: 'ceu-noite', plano: 'fundo', x: 0, y: 0 }] } }, peca, -1200, 1600).raiz
  ceu.addChild(new Graphics().rect(-1200, 400, 2800, 80).fill(0x3a2a5a).rect(-1200, 400, 2800, 4).fill(0x160f30))
  const turma = new Container()
  const bonecos = gente.map((id) => {
    const b = criaBoneco(id, textura, 'cima')
    turma.addChild(b.raiz)
    return { id, b, caiu: false }
  })
  const nomes = gente.map((id) => {
    const e = new Text({ text: nomeDe(id), resolution: 3, style: { fontFamily: 'Patrick Hand', fontSize: 17, fill: 0xfff6e6, stroke: { color: 0x160f30, width: 6, join: 'round' } } })
    e.anchor.set(0.5)
    return e
  })
  const papeis = Array.from({ length: 80 }, (_, n) => new Sprite(peca(`confete-${(n % 6) + 1}`)))
  const festa = new Container({ children: papeis })
  const luz = criaLuz()

  // corda bamba, com a faixa pendurada e um rato em cada ponta
  const texto = new Text({ text: 'SZ Boys liberados!', resolution: 3, style: { fontFamily: 'Patrick Hand', fontSize: 34, fill: 0x1c1440 } })
  texto.anchor.set(0.5)
  const meia = texto.width / 2 + 26
  const pano = new Graphics().poly([-meia, 6, meia, 6, meia - 12, 29, meia, 52, -meia, 52, -meia + 12, 29]).fill(0xffc23c).stroke({ width: 5, color: 0x160f30, join: 'round' })
  texto.y = 28
  const faixa = new Container({ children: [pano, texto] })
  const corda = new Graphics()
  const telaDosRatos = document.createElement('canvas')
  const g = telaDosRatos.getContext('2d')!
  const texturaDosRatos = Texture.from(telaDosRatos)
  texturaDosRatos.dynamic = true
  const ratos = new Sprite(texturaDosRatos)
  ratos.scale.set(1 / RESOLUCAO)
  const trupe = [criaRato(0), criaRato(2)] as const
  // a luz fica atrás da turma: na frente, tingia os rostos
  cena.addChild(ceu, luz.raiz, turma, ...nomes, corda, faixa, ratos, festa)
  const fosso = new Graphics()
  const cortina = criaCortina(peca)
  app.stage.addChild(cena, fosso, cortina.raiz)

  const cai = (i: number) => T.primeira + i * T.vao + T.queda
  const soou = new Set<string>()
  const uma = (evento: string, quando: number, quem = '') => {
    if (t < quando || soou.has(evento + quem)) return
    soou.add(evento + quem)
    if (t - quando < 0.3) som.toca(evento, quem ? { timbre: timbre(quem) } : {})
  }

  let t = 0
  const pinta = (dt: number) => {
    const { width: w, height: h } = app.screen
    // no celular em pé, duas filas
    const emPe = w < h
    const { z, topo } = enquadra(w, h, 1, emPe ? 330 : 640)
    const W = w / z
    const atras = emPe ? Math.ceil(gente.length / 2) : 0
    const tamanho = emPe ? 1.05 : 1.4
    const lugar = (i: number) => {
      const [n, total] = i < atras ? [i, atras] : [i - atras, gente.length - atras]
      return { x: W / 2 + (n - (total - 1) / 2) * min(86, (W - (emPe ? 74 : 90)) / total), y: i < atras ? 290 : emPe ? 446 : 446 - (n % 2) * 10 }
    }
    cena.scale.set(z)
    cena.y = cortina.raiz.y = topo
    fosso.clear().rect(0, 0, w, topo).rect(0, topo + 480 * z, w, max(0, h - topo - 480 * z)).fill(0x120c2e)
    ceu.x = (W - 400) / 2
    cortina.atualiza(1, t, w, h, 480 * z - TABUAS * medidaDaMoldura(w, h), (emPe ? 12 : 30) * z)

    const pulo = t > T.festa ? abs(sin(((t - T.festa) * PI) / 0.62)) * (emPe ? 10 : 40) : 0
    const focos = bonecos.map(({ id, b, caiu }, i) => {
      const { x, y } = lugar(i)
      const d = t - cai(i)
      const quique = d > 0 && d < 0.5 ? abs(sin((d * PI) / 0.25)) * 26 * (1 - d / 0.5) : 0
      b.raiz.visible = d > -T.queda
      b.raiz.position.set(x, d < 0 ? y - 520 * (1 - entre(d, -T.queda, 0) ** 2) : y - quique - pulo)
      b.raiz.scale.set(x > W / 2 + 1 ? -tamanho : tamanho, tamanho)
      nomes[i]!.visible = d >= 0
      nomes[i]!.position.set(x, y + 10 - pulo)
      nomes[i]!.scale.set((emPe ? 0.85 : 1) + 0.6 * (1 - entre(d, 0, 0.18)))
      if (d >= 0 && !caiu) {
        bonecos[i]!.caiu = true
        b.pancada(4)
      }
      if (t > T.festa) b.faz('comemora', 'riso')
      else if (d >= 0) b.faz(CHEGOU[i % CHEGOU.length]!, 'riso')
      else b.faz('cima', 'oh')
      b.atualiza(dt)
      uma('voo-cai', cai(i) - T.queda, id)
      uma('pancada-madeira', cai(i), id)
      uma('amigo-ganhou', cai(i) + 0.08, id)
      return { x, y: y - 70, raio: emPe ? 74 : 92, cor: corDe(id), aceso: t > cai(i) - T.queda - 0.15 }
    })
    luz.atualiza(W, 480, 0.9 * (1 - entre(t, T.festa - 0.25, T.festa)), focos.filter((f) => f.aceso))

    // a faixa entra pela direita, puxada e empurrada em cima da corda
    const anda = suave(entre(t, T.faixa, T.faixa + 1.1))
    const k = min(1, (W - 56) / 2 / meia)
    const x = W / 2 + (1 - anda) * (W / 2 + meia + 60)
    faixa.scale.set(k)
    corda.visible = faixa.visible = t > T.faixa - 0.3
    corda.clear().moveTo(0, CORDA).lineTo(W, CORDA).stroke({ width: 3, color: 0xcdbff0 })
    faixa.position.set(x, CORDA)
    faixa.rotation = sin(t * 3) * 0.012
    const [lw, lh] = [Math.ceil(W * RESOLUCAO), 480 * RESOLUCAO]
    if (telaDosRatos.width !== lw) {
      ;[telaDosRatos.width, telaDosRatos.height] = [lw, lh]
      texturaDosRatos.source.resize(lw, lh)
    }
    g.setTransform(RESOLUCAO, 0, 0, RESOLUCAO, 0, 0)
    g.clearRect(0, 0, W, 480)
    if (corda.visible) {
      const parou = anda === 1
      trupe[0].desenha(g, x - meia * k + 24, CORDA, 1.05, parou ? 'ergue' : 'corre', t, dt, { lado: parou ? 1 : -1 })
      trupe[1].desenha(g, x + meia * k - 24, CORDA, 1.05, parou ? 'danca' : 'empurra', t, dt, { lado: -1, ajuste: { h: 0.5 } })
    }
    texturaDosRatos.source.update()

    festa.visible = t > T.festa
    papeis.forEach((s, n) => {
      s.position.set(((n * 83.7) % W) + sin(t * 2 + n) * 9, (((t - T.festa) * 150 + n * 61) % 540) - 40)
      s.rotation = t * 2 + n
      s.scale.x = Math.cos(t * 4 + n)
    })
    uma('luz-apaga', 0)
    uma('corda-range', T.faixa)
    uma('rato-feliz', T.faixa + 1.1)
    uma('fanfarra', T.festa)
    uma('confete', T.festa)
    uma('plateia-palmas', T.festa + 0.3)
    som.musica(t < T.festa ? 'final-suspense' : 'final-festa')
  }

  if (calmo) {
    t = PARADA
    for (let i = 0; i < 60; i++) pinta(1 / 60) // as molas assentam antes da foto
    app.ticker.addOnce(() => app.ticker.stop(), undefined, -100) // depois de desenhar uma vez
    return
  }
  raiz.style.opacity = '0'
  app.ticker.add(({ deltaMS }) => {
    const dt = min(0.05, deltaMS / 1000)
    t += dt
    raiz.style.opacity = String(min(entre(t, 0, 0.4), 1 - entre(t, T.fim - 0.4, T.fim)))
    if (t >= T.fim) queueMicrotask(fecha) // fora do quadro: ninguém se desmonta no meio do próprio desenho
    else pinta(dt)
  })
}
