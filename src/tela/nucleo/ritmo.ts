/** Quem pediu "reduzir movimento" no sistema vê o resultado sem a animação. */
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches

export const espera = (ms: number) => new Promise<void>((ok) => setTimeout(ok, document.hidden ? 0 : ms))

/** Chama `quadro` de 0 a 1 durante o tempo dado. Com a aba escondida ou movimento reduzido, vai direto ao fim. */
export function anima(ms: number, quadro: (k: number) => void): Promise<void> {
  if (calmo || document.hidden) {
    quadro(1)
    return Promise.resolve()
  }
  return new Promise((ok) => {
    const inicio = performance.now()
    const passo = (agora: number) => {
      const k = Math.max(0, Math.min(1, (agora - inicio) / ms))
      quadro(k)
      if (k < 1) requestAnimationFrame(passo)
      else ok()
    }
    requestAnimationFrame(passo)
  })
}
