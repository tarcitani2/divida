import { criaCodigo, PASSOS } from '../../nucleo/codigo.ts'
import { el } from '../../nucleo/elementos.ts'
import { som } from '../../som/index.ts'

/** Os passos que se fazem deslizando o dedo; depois deles vêm o B e o A. */
const DE_DESLIZAR = PASSOS - 2
/** Menos que isto é toque, não deslize. */
const DESLIZE = 30

/** O código secreto da tela inicial, por setas, WASD ou dedo. Uma lâmpada acende a cada acerto. */
export function criaSegredo(raiz: HTMLElement, aoCompletar: () => void) {
  const codigo = criaCodigo()
  const lampadas = Array.from({ length: PASSOS }, () => el('i'))
  const varal = el('div', { className: 'lampadas', hidden: true }, ...lampadas)
  varal.setAttribute('aria-hidden', 'true')
  // sem teclado, as duas últimas letras aparecem na tela. Valem ao encostar: depois de deslizar, o navegador engole o primeiro clique
  const letras = el('div', { className: 'ultimas', hidden: true }, ...['B', 'A'].map((l) => el('button', { type: 'button', textContent: l, onpointerdown: () => aperta(l) })))
  raiz.append(varal, letras)
  let certos = 0
  let porDedo = false
  let inicio: { x: number; y: number } | null = null

  function aperta(tecla: string) {
    const antes = certos
    certos = codigo.aperta(tecla)
    if (certos) som.toca('codigo-nota', { peso: certos / PASSOS })
    else if (antes) som.toca('luz-apaga')
    varal.hidden = !certos
    lampadas.forEach((l, i) => l.classList.toggle('acesa', i < certos))
    letras.hidden = !porDedo || certos < DE_DESLIZAR
    if (certos < PASSOS) return
    certos = 0
    varal.hidden = letras.hidden = true
    aoCompletar()
  }
  const aoApertar = (e: KeyboardEvent) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || ['Shift', 'CapsLock'].includes(e.key)) return
    if (e.target instanceof HTMLInputElement || document.querySelector('dialog[open]')) return
    porDedo = false
    aperta(e.key)
  }
  const encosta = (e: PointerEvent) => (inicio = e.pointerType === 'touch' && e.isPrimary ? { x: e.clientX, y: e.clientY } : null)
  const solta = (e: PointerEvent) => {
    if (!inicio || !e.isPrimary) return
    const [dx, dy] = [e.clientX - inicio.x, e.clientY - inicio.y]
    inicio = null
    if (Math.hypot(dx, dy) < DESLIZE) return
    porDedo = true
    aperta(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : dy > 0 ? 'ArrowDown' : 'ArrowUp')
  }
  addEventListener('keydown', aoApertar)
  raiz.addEventListener('pointerdown', encosta)
  raiz.addEventListener('pointerup', solta)
  return () => {
    removeEventListener('keydown', aoApertar)
    raiz.removeEventListener('pointerdown', encosta)
    raiz.removeEventListener('pointerup', solta)
  }
}
