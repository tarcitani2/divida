import { Container, Graphics, Sprite, Text, Texture, type Application } from 'pixi.js'
import type { Resultado } from '../../contratos/partida.ts'
import type { Cara } from '../../contratos/turma.ts'
import { montaCenario } from '../nucleo/cenario.ts'
import { criaCortina, medidaDaMoldura, TABUAS } from '../nucleo/cortina.ts'
import { enquadra } from '../nucleo/enquadra.ts'
import { criaLuz, type Holofote } from '../nucleo/luz.ts'
import { ALTURA, criaBoneco } from '../personagens/boneco.ts'
import { nomeDe, ordemDe } from '../personagens/elenco.ts'
import { reacao, timbre } from '../personagens/jeitos.ts'
import type { NomeDaPose } from '../personagens/poses/index.ts'
import { criaRato, type TipoDeRato } from '../ratos/rato.ts'
import { som } from '../som/index.ts'
import { criaPodio } from './podio.ts'
import type { Passo, Roteiro } from './roteiro.ts'

const { sin, abs, max, min, PI, floor } = Math
const entre = (t: number, a: number, b: number) => max(0, min(1, (t - a) / (b - a)))
const mistura = (a: number, b: number, k: number) => a + (b - a) * k
const suave = (k: number) => k * k * (3 - 2 * k)
const TAMANHO = 1.3
/** Quanto da tela o placar ocupa embaixo, e quando o palco encolhe para ele caber. */
const FOSSO = 0.26
/** No celular deitado, o placar precisa de mais. */
const FOSSO_BAIXO = 0.34
export const PLACAR = 3.4
const TORCENDO: NomeDaPose[] = ['pensa', 'parado', 'desespero', 'parado', 'torce']
const PROVOCA: [NomeDaPose, Cara?][] = [['palmas'], ['raiva'], ['zoa'], ['ombros'], ['torce']]

/** A cerimônia: palco escuro, holofote procurando, pódio e festa. O tempo vem do roteiro. */
export function abreCerimonia(app: Application, peca: (id: string) => Texture, textura: (id: string, cara: Cara) => Texture, resultado: Resultado[], roteiro: Roteiro) {
  const { passos, fim } = roteiro
  // na ordem do elenco: a fila não pode entregar o resultado
  const fila = resultado.map((r) => r.jogador).sort((a, b) => ordemDe(a) - ordemDe(b))
  const passoDe = (id: string) => passos.find((p) => p.quem.includes(id))

  // tudo se mede com 480 de altura; a largura sobra
  const cena = new Container()
  const ceu = montaCenario({ cenario: { id: 'final', camadas: [{ peca: 'ceu-noite', plano: 'fundo', x: 0, y: 0 }] } }, peca, -1200, 1600).raiz
  const gente = new Container({ sortableChildren: true })
  const festa = new Container()
  // no celular em pé, o pódio se aperta e quem não subiu fica dos lados, sem tapar os degraus
  const emPe = app.screen.width < app.screen.height
  const minima = emPe ? (fila.length <= 6 ? 500 : 640) : 560
  const podio = criaPodio(passos, emPe ? 104 : 128)
  const telaDosRatos = document.createElement('canvas')
  const g = telaDosRatos.getContext('2d')!
  const texturaDosRatos = Texture.from(telaDosRatos)
  texturaDosRatos.dynamic = true // muda de tamanho com o palco, e o Sprite precisa acompanhar
  const ratos = new Sprite(texturaDosRatos)
  const luz = criaLuz()
  const cortina = criaCortina(peca)
  const coroa = new Graphics().poly([-23, 4, -29, -24, -13, -11, 0, -31, 13, -11, 29, -24, 23, 4]).stroke({ width: 9, color: 0xcdbff0, join: 'round' }).poly([-23, 4, -29, -24, -13, -11, 0, -31, 13, -11, 29, -24, 23, 4]).stroke({ width: 5.5, color: 0x160f30, join: 'round' }).fill(0xffc23c)
  const [anuncio, nome] = [31, 66].map((tamanho, i) => {
    const e = new Text({ text: '', resolution: 3, style: { fontFamily: 'Patrick Hand', fontSize: tamanho, fill: i ? 0xffc23c : 0xf3ecff, stroke: { color: 0x160f30, width: tamanho * 0.24, join: 'round' } } })
    e.anchor.set(0.5)
    return e
  }) as [Text, Text]
  cena.addChild(ceu, podio.raiz, ratos, gente, coroa, festa, luz.raiz, anuncio, nome)
  const fosso = new Graphics()
  app.stage.addChild(cena, fosso, cortina.raiz)
  ceu.addChild(new Graphics().rect(-1200, 400, 2800, 80).fill(0x3a2a5a).rect(-1200, 400, 2800, 4).fill(0x160f30))

  const bonecos = fila.map((id) => {
    const b = criaBoneco(id, textura)
    gente.addChild(b.raiz)
    return { id, b, noAr: false }
  })
  const papeis = Array.from({ length: 90 }, (_, n) => {
    const s = new Sprite(peca(`confete-${(n % 6) + 1}`))
    s.visible = false
    festa.addChild(s)
    return s
  })
  const trupe = Array.from({ length: 9 }, (_, i) => criaRato((i % 3) as TipoDeRato))

  let t = 0
  let z = 1
  let topo = 0
  let W = 853
  const casa = (i: number) => W / 2 + (i - (fila.length - 1) / 2) * min(94, (W - (emPe ? 90 : 150)) / fila.length)
  const chao = 436
  /** Quem não subiu abre espaço para o pódio. */
  const doLado = (id: string) => {
    const resto = fila.filter((q) => !passoDe(q))
    const k = resto.indexOf(id)
    const porLado = Math.ceil(resto.length / 2)
    const vao = emPe ? min(36, 96 / max(1, porLado - 1)) : max(34, (W / 2 - 250) / max(1, porLado))
    const beira = emPe ? 60 : 104
    return k % 2 ? W - beira - (k >> 1) * vao : beira + (k >> 1) * vao
  }
  const lugarNoDegrau = (p: Passo, id: string) => W / 2 + podio.x(p.lugar) + (p.quem.indexOf(id) - (p.quem.length - 1) / 2) * 52
  const onde = (id: string) => {
    const i = fila.indexOf(id)
    const p = passoDe(id)
    const [x0, y0] = [casa(i), 456 - (i % 2) * 8]
    if (p && t >= p.salto) {
      const k = entre(t, p.salto, p.cai)
      return { x: mistura(x0, lugarNoDegrau(p, id), k), y: mistura(y0, chao - podio.altura(p, t), k) - sin(k * PI) * (120 + (4 - p.lugar) * 22), voa: k < 1, subiu: true }
    }
    const s = suave(entre(t, fim + 0.5 + i * 0.06, fim + 1.7 + i * 0.06))
    return { x: mistura(x0, p ? x0 : doLado(id), s), y: y0, voa: false, subiu: false, anda: s > 0 && s < 1 }
  }
  /** Onde está o holofote, quem está nele e em que ponto do suspense. */
  const foco = () => {
    const p = passos.find((q) => t >= q.inicio && t < q.cai + 1.4)
    if (!p) return null
    const naFila = fila.filter((id) => { const q = passoDe(id); return !q || t < q.cai })
    // passeia pela turma, desacelera e para no alvo
    const passeia = (alvo: string, a: number, b: number) => {
      const total = naFila.length * 2 + max(0, naFila.indexOf(alvo))
      const i = min(total, (1 - (1 - entre(t, a, b)) ** 2.2) * total)
      const x = (j: number) => casa(fila.indexOf(naFila[j % naFila.length]!))
      return { x: mistura(x(floor(i)), x(min(total, floor(i) + 1)), suave(min(1, (i % 1) * 1.6))), quem: naFila[Math.round(i) % naFila.length]!, p, certo: false, errado: false }
    }
    const { engano } = p
    if (engano && t < engano.acha) return passeia(engano.quem, p.inicio + 0.5, engano.acha)
    if (engano && t < engano.acha + 1.9) return { x: casa(fila.indexOf(engano.quem)), quem: engano.quem, p, certo: false, errado: true }
    if (t < p.acha) return passeia(p.quem[0]!, engano ? engano.acha + 2 : p.inicio + 0.5, p.acha)
    return { x: onde(p.quem[0]!).x, y: t > p.salto ? onde(p.quem[0]!).y - 80 : undefined, quem: p.quem[0]!, p, certo: true, errado: false }
  }
  type Foco = ReturnType<typeof foco>
  const pose = (id: string, i: number, o: ReturnType<typeof onde>, f: Foco): [NomeDaPose, Cara?] => {
    const p = passoDe(id)
    const depois = t - fim
    if (o.voa) return ['comemora', 'oh']
    if (o.anda) return ['anda']
    if (o.subiu && p) {
      const d = t - p.cai
      if (p.lugar === 1) return [(['comemora', 'soco', 'danca', 'zoa', 'acena'] as const)[floor(d / 1.7 + i) % 5]!, 'riso']
      if (depois > 1.2) return p.lugar === 2 ? [(['aponta', 'raiva', 'ombros', 'zoa'] as const)[floor(depois / 2.1) % 4]!] : [(['raiva', 'zoa', 'murcho', 'cima'] as const)[floor(depois / 1.9 + 1) % 4]!]
      return [d < 1.5 ? reacao(id, 1) : p.lugar === 2 ? 'zoa' : 'palmas', 'riso']
    }
    if (f?.errado && f.quem === id) return t - f.p.engano!.acha < 1.25 ? ['comemora', 'riso'] : ['desespero', 'oh']
    if (depois > 1.7) return PROVOCA[floor(depois / 2.3 + i * 1.3) % 5]!
    if (f && f.quem === id) return f.certo ? [reacao(id, 1), 'riso'] : ['torce', 'oh']
    return [TORCENDO[(i + passos.indexOf(f?.p as Passo) + 3) % 5]!]
  }

  const escreve = (f: Foco) => {
    let [a, b, quando] = ['', '', 0]
    if (t < 2.6) a = t > 0.5 ? 'E o resultado da vida é…' : ''
    else if (f && t < passos.at(-1)!.salto + 0.12) {
      a = f.p.lugar === 1 ? 'E quem venceu na vida foi…' : `Em ${f.p.lugar}º lugar…`
      if (f.errado) {
        const e = f.p.engano!
        if (t < e.acha + 1.2) [b, quando] = [nomeDe(e.quem), e.acha]
        else a = 'Ops. Folha errada.'
      } else if (t > f.p.acha + 0.1) [b, quando] = [f.p.quem.map(nomeDe).join(' e '), f.p.acha + 0.1]
    }
    anuncio.text = a
    nome.text = b && `${b}!`
    anuncio.position.set(W / 2, 96)
    nome.position.set(W / 2, 148)
    const d = t - quando
    nome.scale.set(d < 0.45 ? 1 - Math.exp(-d * 11) * Math.cos(d * 21) : 1)
  }

  const desenhaRatos = (dt: number, w: number) => {
    const nitidez = 1.5
    if (telaDosRatos.width !== Math.ceil(w * nitidez)) {
      ;[telaDosRatos.width, telaDosRatos.height] = [Math.ceil(w * nitidez), 480 * nitidez]
      texturaDosRatos.source.resize(telaDosRatos.width, telaDosRatos.height)
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, telaDosRatos.width, telaDosRatos.height)
    g.setTransform(nitidez, 0, 0, nitidez, 0, 0)
    const f = t - fim
    const [esq, dir] = [max(28, W / 2 - 250), min(W - 28, W / 2 + 250)]
    if (f < 0) {
      // um no tambor, outra regendo o suspense
      const p = passos.find((q) => t >= q.inicio && t < q.cai + 1.8)
      trupe[0]!.desenha(g, esq, chao + 6, 1.45, p && t < p.acha ? 'martela' : p && t > p.cai ? 'acena' : 'parado', t, dt)
      trupe[1]!.desenha(g, dir, chao + 6, 1.4, p ? 'ergue' : 'acena', t, dt, { lado: -1 })
    } else {
      // festa: ratos voando de canhão e trenzinho na frente
      trupe[0]!.desenha(g, esq, chao + 6, 1.5, f % 5 < 2.5 ? 'ergue' : 'acena', t, dt)
      trupe[1]!.desenha(g, dir, chao + 6, 1.5, f % 4 < 2 ? 'ergue' : 'acena', t, dt, { lado: -1 })
      for (let i = 0; i < 2; i++) {
        const k = (f * 0.42 + i * 0.5) % 1
        const lado = i ? 1 : -1
        g.save()
        g.translate(W / 2 + lado * mistura(-W * 0.6, W * 0.6, k), chao - 60 - sin(k * PI) * (190 + i * 40))
        g.rotate(lado * k * 7)
        trupe[2 + i]!.desenha(g, 0, 22, 1.15, 'voa', t, dt)
        g.restore()
      }
      for (let i = 4; i >= 0; i--) {
        const x = ((f * 92) % (W + 420)) - 60 - i * 46
        trupe[4 + i]!.desenha(g, x, 474 - abs(sin(t * 8 - i * 0.55)) * 9, 1.25, i ? 'corre' : 'ergue', t, dt)
      }
    }
    texturaDosRatos.source.update()
    ratos.scale.set(1 / nitidez)
  }

  const soou = new Set<string>()
  const uma = (chave: string, quando: number, evento: string, quem?: string) => {
    if (t < quando || soou.has(chave)) return
    soou.add(chave)
    if (t - quando < 0.4) som.toca(evento, quem ? { timbre: timbre(quem) } : {})
  }
  const quadro = ({ deltaMS }: { deltaMS: number }) => {
    const dt = min(0.05, deltaMS / 1000)
    t += dt
    const { width: w, height: h } = app.screen
    // o palco abre espaço para o placar: encolhe na tela deitada e sobe no celular em pé
    const abre = suave(entre(t, fim + PLACAR - 0.5, fim + PLACAR + 0.1))
    const quadro = enquadra(w, h, 1 - (h < 500 ? FOSSO_BAIXO : FOSSO) * abre, minima)
    z = quadro.z
    topo = quadro.topo * (1 - abre)
    W = w / z
    cena.scale.set(z)
    cena.y = cortina.raiz.y = topo
    fosso.clear().rect(0, 0, w, topo).rect(0, topo + 480 * z, w, max(0, h - topo - 480 * z)).fill(0x120c2e)
    ceu.position.x = (W - 400) / 2
    const f = foco()
    podio.atualiza(t, chao, W / 2)
    for (const [i, x] of bonecos.entries()) {
      const o = onde(x.id)
      const p = passoDe(x.id)
      const vira = o.subiu ? p!.lugar === 3 : o.x > W / 2
      x.b.raiz.position.set(o.x, o.y)
      x.b.raiz.scale.set(vira ? -TAMANHO : TAMANHO, TAMANHO)
      x.b.raiz.zIndex = o.subiu ? o.y - 200 : o.y
      if (x.noAr && !o.voa) x.b.pancada(3)
      x.noAr = o.voa
      x.b.faz(...pose(x.id, i, o, f))
      x.b.atualiza(dt)
    }
    const campeao = passos.at(-1)!
    const d = t - campeao.cai - 0.5
    coroa.visible = d > 0
    if (d > 0) {
      const o = onde(campeao.quem[0]!)
      const k = min(1, d / 0.45)
      coroa.position.set(o.x + 4, mistura(o.y - ALTURA * TAMANHO - 176, o.y - ALTURA * TAMANHO + 12, k * k))
      coroa.rotation = sin(t * 3) * 0.07 + (1 - k) * 2
    }
    // confete: um estouro por degrau e chuva depois do campeão
    const ultimo = passos.findLast((p) => t > p.cai)
    papeis.forEach((s, n) => {
      const e = ultimo ? t - ultimo.cai : -1
      s.visible = e > 0 && (t > fim || (n < 30 && e < 2.4))
      if (!s.visible) return
      if (t > fim) s.position.set(((n * 83.7) % W) + sin(t * 2 + n) * 9, ((t * 78 + n * 61) % 520) - 20)
      else {
        const a = -PI / 2 + ((((n * 37) % 20) - 10) / 10)
        const v = 190 + ((n * 53) % 230)
        s.position.set(W / 2 + podio.x(ultimo!.lugar) + Math.cos(a) * v * e, chao - 130 + sin(a) * v * e + 260 * e * e)
      }
      s.rotation = t * 2 + n
      s.scale.x = Math.cos(t * 4 + n)
    })
    desenhaRatos(dt, W)
    escreve(f)
    const passou = t - fim
    const escuro = passou > 0 ? 0.86 * (1 - entre(passou, 0, 0.35)) : t < 2.4 ? 0.7 : f ? (f.certo && t > f.p.cai ? 0.5 : 0.86) : 0.55
    const focos: Holofote[] = t < 2.6
      ? [{ x: W / 2 + sin(t * 2.1) * W * 0.3, y: 264, raio: 95 }, { x: W / 2 - sin(t * 1.7 + 1) * W * 0.32, y: 240, raio: 95 }]
      : f ? [{ x: f.x, y: ('y' in f && f.y) || 380, raio: f.certo ? 120 : 92 }] : [{ x: W / 2 + 132, y: 350, raio: 130 }, { x: W / 2, y: 330, raio: 150 }]
    luz.atualiza(W, 480, escuro, focos)
    cortina.atualiza(suave(entre(t, 1.2, 2.5)), t, w, h, 480 * z - TABUAS * medidaDaMoldura(w, h), 30 * z)
    uma('abre', 1.2, 'cortina-abre')
    uma('anuncio', 0.5, 'rato-megafone')
    som.musica(t < fim ? 'final-suspense' : 'final-festa')
    for (const p of passos) {
      uma(`fala${p.lugar}`, p.inicio, 'rato-megafone')
      uma(`nome${p.lugar}`, p.acha + 0.1, 'amigo-nome', p.quem[0])
      if (p.engano) uma('nome-errado', p.engano.acha, 'amigo-nome', p.engano.quem)
      uma(`rufo${p.lugar}`, p.acha - 0.8, 'rufo-tum')
      if (p.engano) uma('engano', p.engano.acha + 1.2, 'menu-erro')
      uma(`salto${p.lugar}`, p.salto, 'voo-sobe')
      uma(`cai${p.lugar}`, p.cai, p.lugar === 1 ? 'fanfarra' : 'pancada-madeira')
      uma(`palma${p.lugar}`, p.cai + 0.3, 'plateia-palmas')
    }
  }
  app.ticker.add(quadro)
  return {
    tempo: () => t,
    /** Onde fica a cabeça de alguém na tela, para o balão. */
    cabeca(id: string) {
      const o = onde(id)
      const daCoroa = coroa.visible && id === passos.at(-1)!.quem[0] ? 24 : 0
      return { x: o.x * z, y: topo + (o.y - ALTURA * TAMANHO - 6 - daCoroa) * z }
    },
    /** Onde o palco termina na tela: dali para baixo é do placar. */
    piso: () => topo + 480 * z,
    /** Direto para a festa. */
    pula: () => void (t = max(t, fim + 1.8)),
  }
}
