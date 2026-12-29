import type { Gesto } from '../../contratos/minigame.ts'
import { comCor, el } from '../nucleo/elementos.ts'
import type { Contexto } from '../nucleo/tela.ts'
import type { Jogo } from './jogo.ts'

/** Uma tecla por pessoa no mesmo teclado, longe uma da outra. */
const TECLAS = ['a', 'f', 'j', 'l']
const SOZINHO = [' ']
const DE_ESCOLHA = ['arrowleft', 'arrowright']
const NOMES: Record<string, string> = { ' ': 'Espaço', arrowleft: '←', arrowright: '→' }

/** Botões grandes, que também atendem pelo teclado. Apertar e soltar são gestos diferentes. */
export function criaControles(jogo: Jogo, meus: string[], ctx: Contexto) {
  const teclas = jogo.botoes.length > 1 ? DE_ESCOLHA : meus.length > 1 ? TECLAS : SOZINHO
  const porTecla = new Map<string, { desce(): void; sobe(): void }>()
  const botoes = meus.flatMap((jogador, i) =>
    jogo.botoes.map(({ gesto, texto }, b) => {
      const manda = (g: Gesto) => ctx.pede({ tipo: 'gesto', jogador, gesto: g })
      let baixo = false
      const desce = () => {
        if (baixo || e.disabled) return
        baixo = true
        e.dataset.baixo = 'true'
        manda(gesto)
        if (jogo.botoes.length > 1) {
          botoes.forEach((x) => (x.disabled = true))
          e.dataset.escolhido = 'true'
        }
      }
      const sobe = () => {
        if (!baixo) return
        baixo = false
        delete e.dataset.baixo
        if (gesto === 'aperta') manda('solta')
      }
      const tecla = teclas[jogo.botoes.length > 1 ? b : i]!
      const e: HTMLButtonElement = comCor(el('button', { className: `aperta ${gesto}` }, meus.length > 1 ? el('small', { textContent: ctx.nome(jogador) }) : '', el('span', { textContent: texto }), el('kbd', { textContent: NOMES[tecla] ?? tecla.toUpperCase() })), ctx.cor(jogador))
      e.onpointerdown = (p) => {
        p.preventDefault()
        e.setPointerCapture(p.pointerId)
        desce()
      }
      e.onpointerup = e.onpointercancel = e.onlostpointercapture = sobe
      porTecla.set(tecla, { desce, sobe })
      return e
    }),
  )
  const raiz = el('div', { className: 'controles' }, ...botoes)
  const aoDescer = (e: KeyboardEvent) => {
    const x = porTecla.get(e.key.toLowerCase())
    if (!x || document.querySelector('dialog[open]')) return
    e.preventDefault()
    if (!e.repeat) x.desce()
  }
  const aoSubir = (e: KeyboardEvent) => porTecla.get(e.key.toLowerCase())?.sobe()
  const soltaTudo = () => porTecla.forEach((x) => x.sobe())
  addEventListener('keydown', aoDescer)
  addEventListener('keyup', aoSubir)
  addEventListener('blur', soltaTudo)
  return {
    raiz,
    libera: (sim: boolean) => botoes.forEach((b) => (b.disabled = !sim)),
    desmonta() {
      soltaTudo()
      removeEventListener('keydown', aoDescer)
      removeEventListener('keyup', aoSubir)
      removeEventListener('blur', soltaTudo)
    },
  }
}
