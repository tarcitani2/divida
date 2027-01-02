import falas from '../../../conteudo/falas/plateia.json' with { type: 'json' }
import { comCor, el } from '../nucleo/elementos.ts'
import { timbre } from '../personagens/jeitos.ts'
import { som } from '../som/index.ts'
import type { Humor } from './assento.ts'

const DE: Record<Humor, keyof typeof falas> = { papo: 'antes', atento: 'antes', tenso: 'tenso', zoado: 'zoado', ajudado: 'ajudado', neutro: 'neutro' }
const [INTERVALO, DURA, JUNTOS] = [0.95, 2.1, 4]

interface Assento {
  id: string
  em: { x: number; y: number }
}

/** Comentários da plateia. São texto de verdade, por cima do palco. */
export function criaBaloes(semente: number, cor: (id: string) => string) {
  const raiz = el('div', { className: 'baloes' })
  let proximo = 0
  let n = semente
  let calou = false
  const vivos = new Set<HTMLElement>()
  const poe = (texto: string, a: Assento, k: number, w: number, grande: boolean) => {
    const b = comCor(el('p', { textContent: texto, className: grande ? 'fala final' : 'fala' }), cor(a.id))
    // rente à plateia, para não tapar quem está no palco; as alturas se desencontram
    const sobe = grande ? 112 : 108 + (n % 2) * 30
    raiz.append(b)
    const beira = b.offsetWidth / 2 + 8
    const x = Math.max(beira, Math.min(w - beira, a.em.x))
    b.style.left = `${x}px`
    b.style.top = `${a.em.y - sobe * k}px`
    desviaUm(b)
    vivos.add(b)
    som.toca('murmurio', { timbre: timbre(a.id), x: (a.em.x / w) * 2 - 1 })
    const some = () => (b.remove(), vivos.delete(b))
    setTimeout(some, grande ? 4000 : DURA * 1000)
  }
  /** Zoar e Ajudar são de apertar: o balão que cairia em cima deles sobe. */
  const desviaUm = (b: HTMLElement) => {
    const p = b.getBoundingClientRect()
    const altos = [...document.querySelectorAll<HTMLElement>('.grita:not([hidden])')].map((g) => g.getBoundingClientRect()).filter((g) => p.left < g.right && g.left < p.right && p.bottom > g.top)
    if (altos.length) b.style.top = `${b.offsetTop - (p.bottom - Math.min(...altos.map((g) => g.top))) - 8}px`
  }
  return {
    raiz,
    atualiza(t: number, humor: Humor, publico: Assento[], k: number, w: number) {
      if (calou || t < proximo || !publico.length || vivos.size >= JUNTOS) return
      proximo = t + INTERVALO
      const lista = falas[DE[humor]]
      n++
      poe(lista[n % lista.length]!, publico[(n * 2 + (n >> 2)) % publico.length]!, k, w, false)
    },
    /** A última é sempre a fala da casa, maior, e os outros se calam. */
    ultima(texto: string, publico: Assento[], k: number, w: number) {
      calou = true
      for (const b of vivos) b.remove()
      vivos.clear()
      const a = publico[semente % publico.length]
      if (a) poe(texto, a, k, w, true)
    },
    /** Os botões apareceram depois: quem já estava falando sai da frente. */
    desvia: () => vivos.forEach(desviaUm),
    desmonta: () => raiz.remove(),
  }
}
