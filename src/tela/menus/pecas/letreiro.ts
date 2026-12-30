import { el } from '../../nucleo/elementos.ts'
import { letras } from './botao.ts'
import { calmo } from '../../nucleo/ritmo.ts'
import { criaRato, type TipoDeRato } from '../../ratos/rato.ts'
import type { PoseDoRato } from '../../ratos/poses.ts'
import { som } from '../../som/index.ts'

/** A piada conta uma vez por abertura do jogo; depois o letreiro já nasce pronto. */
let contou = false
const T = { empurra: 1.1, encosta: 2.3, chega: 3.3, corre: 4.3, pula: 5.5, bate: 5.9, cai: 6.1, fim: 9.4 }

const entre = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)))
const mistura = (a: number, b: number, k: number) => a + (b - a) * k
const suave = (k: number) => k * k * (3 - 2 * k)
const treme = (d: number, f = 24, m = 5) => (d < 0 ? 0 : Math.exp(-d * m) * Math.cos(d * f))
const quica = (k: number) => (k < 0.45 ? (k / 0.45) ** 2 : 1 - Math.abs(Math.sin(((k - 0.45) / 0.55) * Math.PI * 2)) * 0.28 * (1 - k))

/** "vida" → um rato empurra "(Dú)" → outro troca a letra na marretada → "(Dí)vida". */
export function criaLetreiro() {
  const u = el('i', { className: 'troca' }, ...letras('ú', 2))
  const i = el('i', { className: 'certa' }, ...letras('í', 2))
  const vaga = el('i', { className: 'vaga' }, u, i)
  const antes = el('span', { className: 'antes' }, ...letras('(D'), vaga, ...letras(')', 3))
  const vida = el('span', { className: 'vida' }, ...letras('vida', 4))
  const linha = el('span', { className: 'l0' }, antes, vida)
  const marca = el('h1', { className: 'marca', ariaLabel: '(Dí)vida, da SZ Boys' }, linha, el('span', { className: 'l1' }, ...letras('da SZ Boys', 8)))
  const tela = el('canvas', { className: 'trupe' })
  tela.setAttribute('aria-hidden', 'true')
  const raiz = el('div', { className: 'letreiro' }, marca, tela)
  const g = tela.getContext('2d')!
  const ratos = ([0, 1, 2] as TipoDeRato[]).map(criaRato)
  let t = contou || calmo ? T.fim : 0
  let ultimo = performance.now()
  let quadro = 0
  const falta = contou ? [] : ([[T.encosta, 'pancada-madeira'], [T.bate, 'martelada'], [T.cai + 0.34, 'carimbo']] as [number, string][])

  const passo = (agora: number) => {
    quadro = requestAnimationFrame(passo)
    const dt = Math.min(0.05, (agora - ultimo) / 1000)
    ultimo = agora
    t += dt
    const [W, H, d] = [tela.clientWidth, tela.clientHeight, Math.min(2, devicePixelRatio || 1)]
    if (!W) return
    if (tela.width !== Math.round(W * d) || tela.height !== Math.round(H * d)) [tela.width, tela.height] = [Math.round(W * d), Math.round(H * d)]
    g.setTransform(d, 0, 0, d, 0, 0)
    g.clearRect(0, 0, W, H)
    // o vão acompanha a letra: a trocada é mais estreita
    const certa = i.querySelector('b')!.offsetWidth
    vaga.style.width = `${mistura(u.offsetWidth, certa, suave(entre(t, T.cai, T.cai + 0.4)))}px`
    const [La, Lv] = [antes.offsetWidth, vida.offsetWidth]
    const z = parseFloat(getComputedStyle(linha).fontSize)
    const x0 = (W - La - Lv) / 2
    const base = linha.getBoundingClientRect().top - tela.getBoundingClientRect().top + z * 0.8
    const topo = base - z * 0.7
    const k = z / 118
    const meio = x0 + vaga.offsetLeft - antes.offsetLeft + vaga.offsetWidth / 2
    const rato = (x: number, y: number, n: TipoDeRato, pose: PoseDoRato, lado: 1 | -1 = 1, escala = 1, marreta = false) =>
      ratos[n]!.desenha(g, x, y, k * escala, pose, t, dt, { lado, silhueta: ['#fff', '#0d0826'], ajuste: { marreta, h: 0.5 } })

    // o "(Dú)" entra empurrado e leva a vida junto
    const chega = t < T.encosta ? mistura(-(x0 + La + z), -La / 2, suave(entre(t, T.empurra, T.encosta))) : mistura(-La / 2, 0, suave(entre(t, T.encosta, T.chega)))
    const tranco = t > T.encosta && t < T.encosta + 1 ? treme(t - T.encosta) * z * 0.03 : 0
    const pancada = treme(t - T.bate, 30, 4)
    antes.style.transform = `translateX(${chega}px) rotate(${pancada * -2.5}deg)`
    vida.style.transform = `translate(${(t < T.encosta ? -La / 2 : chega) + tranco}px, ${pancada * z * 0.05}px)`
    // ú leva a marretada e cai; í despenca no lugar
    const f = entre(t, T.bate, T.bate + 0.75)
    u.style.transform = `translate(${-f * z * 0.5}px, ${f * f * z * 3.4}px) rotate(${-f * 250}deg) scale(1, ${t > T.bate && f < 0.12 ? 0.5 : 1})`
    u.style.visibility = f >= 1 ? 'hidden' : ''
    const s = entre(t, T.cai, T.cai + 0.75)
    i.style.visibility = s ? '' : 'hidden'
    i.style.transform = `translateY(${(quica(s) - 1) * z * 2.6}px) rotate(${(1 - s) * 28}deg)`
    while (falta[0] && t >= falta[0][0]) som.toca(falta.shift()![1])

    if (t < T.fim) {
      if (t > T.empurra && t < T.corre + 1.2) {
        const x = x0 + chega - z * 0.17
        if (t < T.chega) rato(x, base, 1, 'empurra')
        else if (t < T.corre - 0.1) rato(x, base, 1, 'danca')
        else rato(mistura(x, -z, entre(t, T.corre - 0.1, T.corre + 1)), base, 1, 'corre', -1)
      }
      if (t > T.corre) {
        const salto = t > T.pula && t < T.bate + 0.1 ? Math.sin(entre(t, T.pula, T.bate + 0.1) * Math.PI) * z * 0.5 : 0
        const x = t < 7.6 ? mistura(W + z * 0.5, meio + z * 0.42, entre(t, T.corre, T.pula)) : mistura(meio + z * 0.42, W + z * 0.6, entre(t, 7.7, T.fim))
        rato(x, topo - salto, 0, t < T.pula ? 'corre' : t < T.bate + 0.1 ? 'persegue' : t < 7 ? 'ergue' : t < 7.6 ? 'acena' : 'corre', t < 7.6 ? -1 : 1, 0.92, t < 7)
      }
      return
    }
    contou = true
    if (calmo) return
    // depois da piada, um rato passeia em cima
    const volta = (t - T.fim) % 17
    const x = volta < 3.2 ? mistura(-z * 0.5, W * 0.42, volta / 3.2) : volta < 9 ? W * 0.42 : volta < 11 ? mistura(W * 0.42, W * 0.62, (volta - 9) / 2) : volta < 12.8 ? W * 0.62 : mistura(W * 0.62, W + z * 0.6, entre(volta, 12.8, 15.4))
    const pose: PoseDoRato = volta < 3.2 ? 'corre' : volta < 4.4 ? 'acena' : volta < 6.6 ? 'danca' : volta < 7.4 ? 'pula' : volta < 9 ? 'acena' : volta < 11 ? 'corre' : volta < 11.5 ? 'cai' : volta < 12.8 ? 'tonto' : 'corre'
    rato(x, topo, (Math.floor((t - T.fim) / 17) % 3) as TipoDeRato, pose, 1, 0.8)
  }
  quadro = requestAnimationFrame(passo)
  return { raiz, desmonta: () => cancelAnimationFrame(quadro) }
}
