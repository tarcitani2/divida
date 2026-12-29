import { el } from '../../nucleo/elementos.ts'

/** Cada letra solta, para balançar fora de compasso. `de` é o número da primeira. */
export const letras = (texto: string, de = 0) =>
  [...texto].map((c, i) => {
    const b = el('b', { textContent: c === ' ' ? '\u00a0' : c })
    b.style.setProperty('--i', String(de + i))
    return b
  })

/** Todo item de menu: letra branca sobre a noite. Em foco cresce, anda para o lado e ondula. */
export function botao(texto: string, onclick: () => void, extra: Partial<HTMLButtonElement> = {}) {
  const rotulo = el('span', { className: 'txt' }, ...letras(texto))
  rotulo.setAttribute('aria-hidden', 'true')
  return el('button', { type: 'button', className: 'botao', ariaLabel: texto, onclick, ...extra }, rotulo)
}
/** Título de tela, com as letras balançando. */
export function titulo(texto: string) {
  return el('h1', { className: 'titulo', ariaLabel: texto }, ...letras(texto))
}
/** O botão que o Esc aperta. */
export function volta(onclick: () => void, texto = 'Voltar', extra: Partial<HTMLButtonElement> = {}) {
  const b = botao(texto, onclick, extra)
  b.dataset.volta = ''
  return b
}
