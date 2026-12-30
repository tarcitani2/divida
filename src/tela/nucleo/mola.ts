const PASSO = 0.006

/**
 * Leva um valor ao alvo com velocidade própria: `w` é a rapidez, `d` o freio.
 * Freio menor que 1 passa do ponto e volta. Ver docs/animacao/principio.md.
 */
export function mola(w: number, d: number, inicio = 0) {
  let valor = inicio
  let velocidade = 0
  return {
    vai(alvo: number, segundos: number) {
      const n = Math.max(1, Math.ceil(segundos / PASSO))
      const dt = segundos / n
      for (let i = 0; i < n; i++) {
        velocidade += (w * w * (alvo - valor) - 2 * d * w * velocidade) * dt
        valor += velocidade * dt
      }
      return valor
    },
    empurra: (forca: number) => void (velocidade += forca),
    poe: (v: number) => void ([valor, velocidade] = [v, 0]),
  }
}
