/** Atalhos da partida. A tecla aperta o botão de verdade: escondido ou travado, não faz nada. */
export function criaTeclado(teclas: Record<string, HTMLButtonElement>, escolhas: HTMLElement) {
  const aoApertar = (e: KeyboardEvent) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return
    const lado = { ArrowLeft: 0, ArrowRight: 1 }[e.key]
    const botao = lado === undefined ? teclas[e.key.toLowerCase()] : escolhas.querySelectorAll('button')[lado]
    if (!botao || botao.disabled || !botao.offsetParent) return
    // espaço num botão com foco já clica sozinho
    if (e.key === ' ' && document.activeElement instanceof HTMLButtonElement) return
    e.preventDefault()
    botao.click()
  }
  addEventListener('keydown', aoApertar)
  return () => removeEventListener('keydown', aoApertar)
}
