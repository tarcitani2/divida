import { curva as densa } from '../ilha/forma.js'

/** Curva com pontos espaçados: o tremor da mão fica largo, sem virar serrilhado. */
export const curva = (p, fechada = false, vao = 3) => {
  const pontos = densa(p, fechada)
  let ultimo = pontos[0]
  return pontos.filter((q, i) => {
    if (i && i < pontos.length - 1 && Math.hypot(q[0] - ultimo[0], q[1] - ultimo[1]) < vao) return false
    ultimo = q
    return true
  })
}
