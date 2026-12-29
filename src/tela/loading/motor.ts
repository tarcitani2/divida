import { CLARO, criaPapel, entre, FUNDO, limita, mistura, type Cena, type Momento } from './quadro.ts'

/** Dura o mesmo para todos: apertar muda o show, não o tempo. */
const INTERATIVA = 10
const CALOR = [[243, 236, 255], [255, 194, 60], [255, 106, 60]] as const
/** A cor esquenta com o embalo. */
const calor = (v: number) => {
  const [a, b, k] = v < 0.5 ? [CALOR[0], CALOR[1], v * 2] : [CALOR[1], CALOR[2], v * 2 - 1]
  return `rgb(${a.map((x, i) => Math.round(mistura(x, b[i]!, k)))})`
}
/** Porcentagem mentirosa: anda aos trancos e empaca em 99. */
const MENTIRA = [[0, 0], [0.12, 18], [0.2, 19], [0.36, 47], [0.5, 48], [0.62, 83], [0.78, 99], [1, 99]] as const
const mente = (k: number) => {
  const i = Math.max(1, MENTIRA.findIndex(([x]) => x >= k))
  const [a, b] = [MENTIRA[i - 1]!, MENTIRA[i]!]
  return mistura(a[1], b[1], entre(k, a[0], b[0]))
}

interface Pedido {
  cena: Cena
  /** vira a versão de apertar teclas */
  interativo?: boolean
  /** vinheta: sem frase, sem porcentagem, e enche mais a tela */
  limpa?: boolean
  aoBater?(golpes: number): void
}

/** Toca uma cena em tela cheia. O motor não conhece nenhuma delas. */
export function criaMotor(tela: HTMLCanvasElement) {
  const g = tela.getContext('2d')!
  const papel = criaPapel(g)
  const toque = matchMedia('(pointer: coarse)').matches

  return {
    toca({ cena, interativo = false, limpa = false, aoBater }: Pedido) {
      const m: Momento = { t: 0, dt: 0, esq: 0, dir: 400, v: 0, fase: 0, golpes: 0, desde: 9, mem: {} }
      const total = interativo ? INTERATIVA : (cena.dura ?? INTERATIVA)
      let real = 0
      let antes = performance.now()
      let quadro = 0
      papel.esquece()

      const desenha = () => {
        const { width: W, height: H } = tela
        const e = Math.min(W / 400, H / (interativo ? 500 : 470))
        g.setTransform(1, 0, 0, 1, 0, 0)
        g.globalAlpha = 1
        g.fillStyle = FUNDO
        g.fillRect(0, 0, W, H)
        const sacode = Math.max(0, m.v - 0.45) * 7 * e
        papel.cor = interativo ? calor(m.v) : CLARO
        g.setTransform(e, 0, 0, e, W / 2 - 200 * e + (Math.random() - 0.5) * sacode, H / 2 - (interativo ? 232 : 215) * e + (Math.random() - 0.5) * sacode)
        g.lineCap = g.lineJoin = 'round'
        const z = limpa ? limita(W / e / 430, 1, 1.35) : 1
        m.esq = 200 - W / 2 / e / z
        m.dir = 200 + W / 2 / e / z
        g.save()
        g.translate(200, 205)
        g.scale(z, z)
        g.translate(-200, -205)
        papel.comeca()
        cena.desenha(papel, m)
        g.restore()
        g.globalAlpha = 1
        if (!limpa) legenda()
        const apaga = Math.max(1 - real / 0.3, 1 - (total - real) / 0.3)
        if (apaga > 0) {
          g.setTransform(1, 0, 0, 1, 0, 0)
          g.globalAlpha = limita(apaga)
          g.fillStyle = FUNDO
          g.fillRect(0, 0, W, H)
        }
      }
      const legenda = () => {
        const escreve = (texto: string, y: number, tamanho: number, cor: string) => {
          Object.assign(g, { textAlign: 'center', textBaseline: 'middle', font: `${tamanho}px 'Patrick Hand', cursive`, fillStyle: cor })
          g.fillText(texto, 200, y)
        }
        escreve(`${cena.frase}${'.'.repeat(1 + (Math.floor(real * 2.5) % 3))}`, 365, 22, '#b9add8')
        escreve(`${Math.round(cena.porcento ? cena.porcento(m.t) : mente(real / total))}%`, 391, 22, papel.cor)
        if (!interativo) return
        const convite = toque ? 'toque na tela sem parar!' : 'aperte qualquer tecla sem parar!'
        escreve(m.golpes < 3 ? convite : m.v > 0.72 ? 'NO TALO!' : `${m.golpes} toques`, 428, 24 * (1 + Math.exp(-m.desde * 9) * 0.16), papel.cor)
      }
      const mede = () => {
        const d = Math.min(2, devicePixelRatio || 1)
        tela.width = Math.max(1, tela.clientWidth * d)
        tela.height = Math.max(1, tela.clientHeight * d)
      }
      const bate = () => {
        if (!interativo) return
        m.golpes++
        m.desde = 0
        m.v = Math.min(1, m.v + 0.2 * (1.15 - m.v))
        aoBater?.(m.golpes)
      }
      const tecla = (e: KeyboardEvent) => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return
        e.preventDefault()
        if (interativo) bate()
        else if (limpa) pula()
      }
      const clique = () => (interativo ? bate() : limpa ? pula() : undefined)
      /** Vai para o apagar das luzes. */
      const pula = () => void (real = Math.max(real, total - 0.3))

      const olho = new ResizeObserver(mede)
      olho.observe(tela)
      mede()
      addEventListener('keydown', tecla, true)
      tela.addEventListener('pointerdown', clique)
      const pronta = new Promise<void>((ok) => {
        const passo = (agora: number) => {
          const s = Math.min(0.05, Math.max(0, (agora - antes) / 1000))
          antes = agora
          real += s
          m.desde += s
          // o embalo cai sozinho
          m.v = m.v < 0.01 ? 0 : m.v * Math.exp(-s * 0.7)
          m.fase += s * (0.7 + m.v * 4.3)
          const ritmo = interativo && cena.dura ? 1 + m.v * 3.2 : 1
          m.dt = papel.dt = s * ritmo
          m.t += m.dt
          if (cena.dura && m.t >= cena.dura && interativo) m.t %= cena.dura
          desenha()
          if (real < total) quadro = requestAnimationFrame(passo)
          else ok()
        }
        quadro = requestAnimationFrame(passo)
      })
      return {
        /** Alguém de outra tela apertou. */
        embala: (v: number) => void (m.v = Math.max(m.v, v)),
        pronta: pronta.finally(() => {
          cancelAnimationFrame(quadro)
          olho.disconnect()
          removeEventListener('keydown', tecla, true)
          tela.removeEventListener('pointerdown', clique)
        }),
      }
    },
  }
}
