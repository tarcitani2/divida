import { el } from '../nucleo/elementos.ts'
import { mola } from '../nucleo/mola.ts'
import { som } from '../som/index.ts'

const [LARGURA, ALTURA] = [176, 110]
/** A ponta do nariz é o que encosta no item. */
const [NARIZ_X, NARIZ_Y] = [150, 54]
const ITENS = 'button:not(:disabled), input, summary'
const NOITE = '#0d0826'

const caminho = (d: string) => new Path2D(d)
// orelha redonda, focinho comprido e côncavo, bolinha na ponta e dois dentes; atrás, o corte de uma seta
const CRANIO = caminho('M8 27C26 24 52 26 66 38 80 49 106 50 140 49V60C112 63 88 68 68 77 50 85 26 87 8 86L29 57Z')
const MAXILAR = caminho('M54 74C74 74 98 68 121 64 112 76 86 87 58 87Z')
const DENTES = caminho('M107 60h6.4v10.5h-6.4ZM115.5 60h6.4v10.5h-6.4Z')
const BIGODES = [[92, 17], [80, 28], [92, 93], [80, 83]] as const

/** O cursor dos menus: um focinho de rato, todo branco, que segue o foco. Também cuida das setas do teclado. */
export function criaFocinho(menus: HTMLElement) {
  const tela = el('canvas', { className: 'focinho', hidden: true })
  tela.setAttribute('aria-hidden', 'true')
  document.body.append(tela)
  const g = tela.getContext('2d')!
  const [x, y, giro, boca, orelha] = [mola(24, 0.62, -200), mola(24, 0.58), mola(20, 0.5), mola(50, 0.6), mola(16, 0.3)]
  let mordida = 9
  let t = 0
  let antes = 0
  let visto = false
  let onde = { x: 0, y: 0 }
  let ultimo: Element | null = null

  const area = () => [...document.querySelectorAll('dialog[open]')].at(-1) ?? menus
  const visiveis = () => [...area().querySelectorAll<HTMLElement>(ITENS)].filter((b) => b.getClientRects().length)
  const ligado = () => menus.dataset.tela !== 'partida'

  function desenha(aberta: number, bal: number) {
    const d = Math.min(2, devicePixelRatio || 1)
    if (tela.width !== LARGURA * d) [tela.width, tela.height] = [LARGURA * d, ALTURA * d]
    g.setTransform(d, 0, 0, d, 0, 0)
    g.clearRect(0, 0, LARGURA, ALTURA)
    g.lineJoin = g.lineCap = 'round'
    const fareja = Math.sin(t * 2.3) > 0.4 ? Math.sin(t * 34) * 2 : 0
    const nariz = new Path2D()
    nariz.arc(142, 53 + fareja, 8.6, 0, 7)
    const ouvido = new Path2D()
    ouvido.ellipse(40, 24, 13, 15.5, -0.55 + bal, 0, 7)
    const gira = (px: number, py: number, a: number, faz: () => void) => {
      g.save()
      g.translate(px, py)
      g.rotate(a)
      g.translate(-px, -py)
      faz()
      g.restore()
    }
    const bigode = (w: number) => {
      g.lineWidth = w
      BIGODES.forEach(([bx, by], i) => {
        const m = Math.sin(t * 3.1 + i * 2) * 2.4 + fareja * 1.6
        g.beginPath()
        g.moveTo(121, 55)
        g.quadraticCurveTo(108, 55 + (by - 55) * 0.72 + m * 0.4, bx, by + m)
        g.stroke()
      })
    }
    for (const borda of [true, false]) {
      g.strokeStyle = borda ? NOITE : '#fff'
      g.fillStyle = '#fff'
      const risca = (c: Path2D, w: number) => {
        g.lineWidth = borda ? 9 : w
        g.stroke(c)
        if (!borda) g.fill(c)
      }
      gira(56, 76, aberta * 0.5, () => risca(MAXILAR, 0.1))
      gira(52, 64, -aberta * 0.2, () => {
        risca(ouvido, 0.1)
        if (!borda) g.strokeStyle = NOITE
        risca(CRANIO, 3.4)
        risca(DENTES, 2.6)
        risca(nariz, 0.1)
        if (!borda) {
          g.lineWidth = 4.5
          g.stroke(ouvido)
          g.fill(ouvido)
          g.strokeStyle = '#fff'
        }
        bigode(borda ? 6.5 : 2.4)
      })
    }
  }

  const quadro = (agora: number) => {
    requestAnimationFrame(quadro)
    const dt = Math.min(0.05, (agora - antes) / 1000)
    antes = agora
    const a = document.activeElement
    const alvo = ligado() && a instanceof HTMLElement && a.matches(ITENS) && area().contains(a) ? a : null
    tela.hidden = !alvo
    if (!alvo) return void (visto = false)
    t += dt
    mordida += dt
    const caixa = (alvo.querySelector('.txt, .retrato') ?? alvo).getBoundingClientRect()
    const deCima = alvo.classList.contains('personagem')
    const k = Math.max(0.42, Math.min(1.1, innerHeight / 800, innerWidth / 900)) * (deCima ? 0.6 : alvo.matches('.opcao, input, .botoes button:not(.botao)') ? 0.55 : 1)
    // dentada: recua, avança e volta
    const avanco = mordida < 0.12 ? -mordida * 83 : mordida < 0.24 ? -10 + (mordida - 0.12) * 283 : mordida < 0.5 ? 24 * (1 - (mordida - 0.24) / 0.26) : 0
    const vai = (Math.sin(t * 4.2) * 4 + avanco) * k
    const [px, py, pg] = deCima ? [caixa.left + caixa.width / 2, caixa.top - 4 + vai, Math.PI / 2] : [caixa.left - 12 * k + vai, caixa.top + caixa.height / 2, 0]
    if (!visto) {
      visto = true
      x.poe(px - (deCima ? 0 : 140))
      y.poe(py - (deCima ? 140 : 0))
      giro.poe(pg)
      onde = { x: px, y: py }
    }
    const [X, Y] = [x.vai(px, dt), y.vai(py, dt)]
    const vy = dt ? (Y - onde.y) / dt : 0
    onde = { x: X, y: Y }
    const G = giro.vai(pg + (deCima ? 0 : Math.max(-0.5, Math.min(0.5, vy * 0.0006))), dt)
    desenha(Math.max(0, boca.vai(mordida < 0.13 ? 1 : 0, dt)), Math.sin(t * 1.7) * 0.1 + orelha.vai(Math.max(-1, Math.min(1, -vy * 0.0016)), dt) * 0.5)
    tela.style.transform = `translate(${X - NARIZ_X}px, ${Y - NARIZ_Y}px) rotate(${G}rad) scale(${k})`
  }
  requestAnimationFrame(quadro)

  /** Vai para o item mais perto na direção da seta. */
  function anda(tecla: string) {
    const lista = visiveis()
    const a = document.activeElement as HTMLElement
    if (!lista.includes(a)) return void lista[0]?.focus()
    const deLado = tecla === 'ArrowLeft' || tecla === 'ArrowRight'
    const sinal = tecla === 'ArrowRight' || tecla === 'ArrowDown' ? 1 : -1
    const centro = (e: HTMLElement) => {
      const r = e.getBoundingClientRect()
      return [r.left + (deLado ? r.width / 2 : 0), r.top + r.height / 2, r.height] as const
    }
    const [ax, ay, ah] = centro(a)
    let melhor: [HTMLElement, number] | undefined
    for (const b of lista) {
      if (b === a) continue
      const [bx, by] = centro(b)
      const frente = (deLado ? bx - ax : by - ay) * sinal
      const lado = Math.abs(deLado ? by - ay : bx - ax)
      if (frente < 6 || (deLado && lado > ah * 0.8)) continue
      const nota = frente + lado * (deLado ? 3 : 0.35)
      if (!melhor || nota < melhor[1]) melhor = [b, nota]
    }
    const proximo = melhor?.[0] ?? (deLado ? undefined : sinal > 0 ? lista[0] : lista.at(-1))
    proximo?.focus()
  }
  addEventListener('keydown', (e) => {
    if (!ligado() || !e.key.startsWith('Arrow')) return
    if (e.target instanceof HTMLInputElement && (e.target.type === 'range' || /Left|Right/.test(e.key))) return
    e.preventDefault()
    anda(e.key)
  })
  addEventListener('keydown', (e) => {
    if (ligado() && e.key === 'Escape' && !document.querySelector('dialog[open]')) menus.querySelector<HTMLElement>('[data-volta]')?.click()
  })
  menus.addEventListener('focusin', ({ target }) => {
    if (target instanceof Element && target !== ultimo && target.matches(ITENS) && ligado() && ultimo) som.toca('menu-passa')
    ultimo = target as Element
  })
  menus.addEventListener('pointerover', (e) => {
    const b = e.pointerType === 'mouse' && ligado() && (e.target as Element).closest<HTMLElement>('button:not(:disabled)')
    if (b && b !== document.activeElement) b.focus({ preventScroll: true })
  })
  menus.addEventListener('click', ({ target }) => (target as Element).closest('button') && (mordida = 0))
}
