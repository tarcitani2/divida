// A forma da ilha, em unidades de trilha. Só geometria: serve para pintar e para conferir.
// Plano (a, b): a anda para a direita, b para baixo. Distância aqui é a mesma em qualquer direção; na tela, b encolhe.

/** Vista de cima, para o voo do menu: sem inclinação nem altura. */
export const vista = { planta: false }
/** Do plano da ilha para a tela, com altura h. */
export const paraTela = (a, b, h = 0) => (vista.planta ? [a * 14.142, b * 14.142] : [a * 14.142, b * 8.485 - h])
/** Quanto a trilha encolhe em relação ao rascunho abaixo. As peças não mudam de tamanho. */
const ESCALA = 0.86
/** Altura da passarela no meio do caminho. */
export const ALTURA = 21
/** Largura do trecho em rampa, em cada ponta da passarela. */
const RAMPA = 15

const TRACADO = {
  inicio: [[-47, 27], [-50, 14], [-46, 1], [-50, -12], [-43, -25], [-30, -31], [-17, -26], [-5, -33], [8, -35], [17, -28]],
  passarela: [[17, -28], [15, -17], [22, -8], [34, -3], [45, 5], [54, 16], [50, 28], [37, 31], [26, 34]],
  rua: [[17, -28], [31, -36], [46, -32], [54, -19], [50, -6], [41, 0], [32, 7], [23, 2], [13, 8], [16, 19], [26, 23], [26, 34]],
  final: [[26, 34], [13, 38], [1, 32], [-10, 38], [-24, 38], [-34, 29], [-34, 17], [-25, 8], [-12, 11], [-1, 13], [6, 3], [-1, -9], [-14, -14], [-27, -10]],
}

export const ZONAS = [
  { id: 'centrao', nome: 'CENTRÃO', cor: '#9a8fd8', centro: [-17, -19], raio: [36, 21] },
  { id: 'praia', nome: 'PRAIA', cor: '#f3c980', centro: [31, -17], raio: [25, 23] },
  { id: 'morro', nome: 'MORRO', cor: '#d9704f', centro: [26, 17], raio: [29, 23] },
  { id: 'roca', nome: 'ROÇA', cor: '#57b85e', centro: [-21, 18], raio: [33, 23] },
]

/** A zona mais perto do ponto, contando o tamanho de cada uma. */
export const zonaDe = ([a, b]) => ZONAS.map((z) => [Math.hypot((a - z.centro[0]) / z.raio[0], (b - z.centro[1]) / z.raio[1]), z.id]).sort((x, y) => x[0] - y[0])[0][1]

/** Curva suave que passa por todos os pontos. */
export function curva(p, fechada = false, passo = 0.25) {
  const n = p.length
  const pega = (i) => (fechada ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))])
  const pontos = []
  for (let i = 0; i < (fechada ? n : n - 1); i++) {
    const [a, b, c, d] = [pega(i - 1), pega(i), pega(i + 1), pega(i + 2)]
    const k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / passo))
    for (let j = 0; j < k; j++) {
      const t = j / k
      const f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)
      pontos.push([f(0), f(1)])
    }
  }
  if (!fechada) pontos.push(p[n - 1])
  return pontos
}

/** Cada trecho com sua linha e a posição de cada casa: [a, b, altura]. */
export function trilha(mapa) {
  return Object.fromEntries(
    mapa.trechos.map((t) => {
      const linha = curva(TRACADO[t.id].map(([a, b]) => [a * ESCALA, b * ESCALA]))
      const soma = [0]
      for (let i = 1; i < linha.length; i++) soma.push(soma[i - 1] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]))
      const total = soma.at(-1)
      const em = (s) => {
        const i = Math.max(1, soma.findIndex((v) => v >= s))
        const f = (s - soma[i - 1]) / (soma[i] - soma[i - 1])
        const h = t.dobro ? ALTURA * Math.max(0, Math.min(1, s / RAMPA, (total - s) / RAMPA)) : 0
        return [linha[i - 1][0] + (linha[i][0] - linha[i - 1][0]) * f, linha[i - 1][1] + (linha[i][1] - linha[i - 1][1]) * f, h]
      }
      // Bifurcação: a ponta é a última casa de quem chega. Junção: a ponta é a primeira casa de quem sai.
      const entradas = mapa.trechos.filter((o) => o.segue.includes(t.id)).length
      const saidaDividida = t.segue.some((s) => mapa.trechos.filter((o) => o.segue.includes(s)).length > 1)
      const n = t.casas.length
      const passo = total / (entradas > 1 ? n - 1 : saidaDividida ? n + 1 : n)
      const casas = t.casas.map((_, i) => em(Math.min(total, passo * (entradas > 1 ? i : i + 1))))
      return [t.id, { linha, casas, passo, alta: !!t.dobro }]
    }),
  )
}
