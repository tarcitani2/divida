// Peças do corpo de borracha: círculos e trechos afinados somados num caminho só.
export type Ponto = [number, number]
export const limita = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export const circulo = (p: Path2D, [x, y]: Ponto, r: number) => {
  p.moveTo(x + r, y)
  p.arc(x, y, Math.max(0.1, r), 0, 7)
}
export function poligono(p: Path2D, lista: Ponto[]) {
  // mesmo sentido em todas as peças: sentidos opostos abririam buraco na soma
  const area = lista.reduce((s, a, i) => s + a[0] * lista[(i + 1) % lista.length]![1] - lista[(i + 1) % lista.length]![0] * a[1], 0)
  const l = area < 0 ? [...lista].reverse() : lista
  l.forEach((a, i) => (i ? p.lineTo(...a) : p.moveTo(...a)))
  p.closePath()
}
function trecho(p: Path2D, a: Ponto, b: Ponto, r0: number, r1: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
  poligono(p, [[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1], [b[0] - nx * r1, b[1] - ny * r1], [a[0] - nx * r0, a[1] - ny * r0]])
}
/** Tubo mole que passa pelos pontos, com um raio em cada. `folga` engrossa tudo por igual. */
export function tubo(p: Path2D, pontos: Ponto[], raios: number[], folga: number, passos = 5) {
  const em = (i: number) => pontos[limita(i, 0, pontos.length - 1)]!
  const raio = (i: number) => raios[limita(i, 0, raios.length - 1)]!
  const curva = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
  let antes: [Ponto, number] | undefined
  for (let i = 0; i < pontos.length - 1; i++)
    for (let j = i ? 1 : 0; j <= passos; j++) {
      const t = j / passos
      const q = [0, 1].map((e) => curva(em(i - 1)[e as 0], em(i)[e as 0], em(i + 1)[e as 0], em(i + 2)[e as 0], t)) as Ponto
      const r = Math.max(0.2, raio(i) + (raio(i + 1) - raio(i)) * t * t * (3 - 2 * t) + folga)
      circulo(p, q, r)
      if (antes) trecho(p, antes[0], q, antes[1], r)
      antes = [q, r]
    }
}
/** Meio de um membro dobrado: onde fica o joelho ou o cotovelo. */
export function dobra(a: Ponto, b: Ponto, lado: number, comprimento: number): Ponto {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const f = Math.sqrt(Math.max(0, comprimento * comprimento - l * l)) * 0.5
  return [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * f * lado, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * f * lado]
}
