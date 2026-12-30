import { preferencia } from './preferencias.ts'

const pedido = preferencia('movimento')
/** Quem pediu "reduzir movimento", no sistema ou no jogo, vê o resultado sem a animação. Vale desde a abertura da página. */
export const calmo = pedido === 'do sistema' ? matchMedia('(prefers-reduced-motion: reduce)').matches : pedido === 'reduzido'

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
