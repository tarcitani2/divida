// Caixa de material: cor, traço e recorte de papel usados por todas as peças pintadas.
// O estilo está em docs/visual/estilo.md.
const VOLTA = Math.PI * 2
export const CONTORNO = '#160f30'
export const LETRA = "'Patrick Hand'"

/** Sorteio com semente: a mesma peça sai sempre igual. */
export const sorteio = (s) => {
  s = Math.imul((s | 0) + 77, 2654435761) >>> 0 || 1
  return () => {
    s ^= s << 13
    s >>>= 0
    s ^= s >>> 17
    s ^= s << 5
    s >>>= 0
    return s / 4294967296
  }
}

// ——— cor ———
const partes = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const junta = (v) => `#${v.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`
export const mistura = (a, b, t) => {
  const [x, y] = [partes(a), partes(b)]
  return junta(x.map((v, i) => v + (y[i] - v) * t))
}
/** Negativo escurece para o roxo; positivo clareia para o papel. */
export const tom = (c, t) => (t < 0 ? mistura(c, '#3a1f45', -t) : mistura(c, '#fff3cf', t))
const comAlfa = (c, a) => `rgba(${partes(c)},${a})`
/** Leva a cor para a noite sem apagar: mais saturação, menos brilho e um pouco de roxo. */
export function noite(c) {
  const v = partes(c).map((q) => q / 255)
  const luz = (Math.max(...v) + Math.min(...v)) / 2
  if (luz > 0.86) return mistura('#efe8f6', c, 0.2)
  return mistura(junta(v.map((q) => Math.max(0, Math.min(1, (luz + (q - luz) * 1.34) * 0.87)) * 255)), '#3a2ca0', 0.13)
}

// ——— forma ———
export const linhaReta = (p, fechada = true, passo = 2.5) => {
  const o = []
  const n = p.length
  for (let i = 0; i < (fechada ? n : n - 1); i++) {
    const [a, b] = [p[i], p[(i + 1) % n]]
    const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo))
    for (let j = 0; j < k; j++) o.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k])
  }
  if (!fechada) o.push(p[n - 1])
  return o
}
export const retangulo = (x, y, w, h) => linhaReta([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])
export const oval = (x, y, a, b = a, n = 40) => Array.from({ length: n }, (_, i) => [x + a * Math.cos((i / n) * VOLTA), y + b * Math.sin((i / n) * VOLTA)])
/** Treme de leve, como mão de gente. */
export function treme(p, semente, forca = 1) {
  const r = sorteio(semente)
  const k = [r(), r(), r(), r()].map((v) => v * VOLTA)
  const n = p.length
  const [q, w] = [Math.max(1, Math.round(n / 19)), Math.max(2, Math.round(n / 8))]
  return p.map(([x, y], i) => {
    const t = (i / n) * VOLTA
    return [x + forca * (0.6 * Math.sin(q * t + k[0]) + 0.35 * Math.sin(w * t + k[1])), y + forca * (0.6 * Math.sin(q * t + k[2]) + 0.35 * Math.sin(w * t + k[3]))]
  })
}
export const caminho = (g, p, fechado = true) => {
  g.beginPath()
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  if (fechado) g.closePath()
}
export const caixa = (p) => {
  const [X, Y] = [p.map((q) => q[0]), p.map((q) => q[1])]
  return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]
}
export const enche = (g, p, cor) => {
  caminho(g, p)
  g.fillStyle = cor
  g.fill()
}
const anda = (p, x, y) => p.map((q) => [q[0] + x, q[1] + y])

// ——— traço e enchimento ———
export function risco(g, p, { largura = 1.8, cor = CONTORNO, semente = 1, fechado = false } = {}) {
  const r = sorteio(semente)
  const [a, b] = [r() * 9, r() * 9]
  const n = p.length
  g.save()
  g.strokeStyle = cor
  g.lineCap = g.lineJoin = 'round'
  for (let i = 0; i < (fechado ? n : n - 1); i++) {
    const [u, v] = [p[i], p[(i + 1) % n]]
    g.lineWidth = largura * (0.9 + 0.2 * Math.sin(i * 0.12 + a) + 0.12 * Math.sin(i * 0.05 + b))
    g.beginPath()
    g.moveTo(...u)
    g.lineTo(...v)
    g.stroke()
  }
  g.restore()
}
function lapis(g, [x0, y0, x1, y1], angulo, vao, r, pincel) {
  const D = Math.hypot(x1 - x0, y1 - y0) / 2 + vao
  g.save()
  g.translate((x0 + x1) / 2, (y0 + y1) / 2)
  g.rotate(angulo)
  for (let y = -D; y < D; y += vao * (0.75 + r() * 0.5)) {
    pincel()
    const t = (r() - 0.5) * vao * 1.6
    g.beginPath()
    g.moveTo(-D, y + t)
    g.quadraticCurveTo(0, y + (r() - 0.5) * vao * 2.4, D, y - t)
    g.stroke()
  }
  g.restore()
}
/** Peça de papel: cor chapada, faixa de luz em cima à esquerda, sombra recortada embaixo e lápis só na sombra. */
export function papel(g, forma, cor, { semente = 1, largura = 1.7, tremor = 0.5, crua = false } = {}) {
  const p = treme(forma, semente, tremor)
  const r = sorteio(semente * 3 + 1)
  const c = crua ? cor : noite(cor)
  const b = caixa(p)
  const menor = Math.min(b[2] - b[0], b[3] - b[1])
  g.save()
  caminho(g, p)
  g.clip()
  if (menor > 190) {
    // campo grande: só manchas largas, sem luz nem sombra
    enche(g, p, c)
    lapis(g, b, 0.05, 26, r, () => {
      g.lineWidth = 16 + r() * 22
      g.strokeStyle = comAlfa(tom(c, r() < 0.5 ? -0.2 : 0.14), 0.26)
    })
  } else {
    const luz = Math.min(4.5, menor * 0.09)
    const sombra = Math.min(11, menor * 0.2)
    enche(g, p, tom(c, 0.34))
    enche(g, anda(p, luz, luz), c)
    const fora = () => {
      g.beginPath()
      g.rect(b[0] - 9, b[1] - 9, b[2] - b[0] + 18, b[3] - b[1] + 18)
      anda(p, -sombra, -sombra * 0.8).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
      g.closePath()
    }
    fora()
    g.fillStyle = mistura(tom(c, -0.3), '#241a66', 0.22)
    g.fill('evenodd')
    if (menor > 12) {
      fora()
      g.clip('evenodd')
      lapis(g, b, -0.8, Math.max(2.6, menor * 0.06), r, () => {
        g.lineWidth = Math.max(0.7, menor * 0.016)
        g.strokeStyle = comAlfa(tom(c, -0.62), 0.3)
      })
    }
  }
  g.restore()
  if (largura) risco(g, p, { largura, semente, fechado: true })
}
export function escreve(g, texto, x, y, tamanho, cor) {
  g.fillStyle = g.strokeStyle = cor
  g.font = `${tamanho}px ${LETRA}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineWidth = tamanho * 0.05
  g.strokeText(texto, x, y)
  g.fillText(texto, x, y)
}

// ——— recorte ———
export const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) })

/** Recorta a pintura: fio lilás, espessura do papel e sombra curta. A âncora é o ponto (0, 0) da pintura. */
export function recorta([x0, y0, x1, y1], pinta, { escala = 4, fio = 1, sombra = 1 } = {}) {
  const folga = fio * 2 + 7
  const [ox, oy, w, h] = [x0 - folga, y0 - folga, x1 - x0 + folga * 2, y1 - y0 + folga * 2]
  const nova = () => tela(w * escala, h * escala)
  const arte = nova()
  const g = arte.getContext('2d')
  g.scale(escala, escala)
  g.translate(-ox, -oy)
  g.lineCap = g.lineJoin = 'round'
  pinta(g)
  const chapa = (cor) => {
    const c = nova()
    const s = c.getContext('2d')
    for (let i = 0; i < 20; i++) {
      const t = (i / 20) * VOLTA
      const k = fio * escala * (1 + 0.22 * Math.sin(t * 3 + w))
      s.drawImage(arte, Math.cos(t) * k, Math.sin(t) * k)
    }
    s.globalCompositeOperation = 'source-in'
    s.fillStyle = cor
    s.fillRect(0, 0, c.width, c.height)
    return c
  }
  const pronta = nova()
  const o = pronta.getContext('2d')
  o.save()
  Object.assign(o, { shadowColor: 'rgba(10,5,40,.6)', shadowBlur: 2.2 * escala * sombra, shadowOffsetX: 1.6 * escala * sombra, shadowOffsetY: 2.2 * escala * sombra })
  o.drawImage(chapa('#33246b'), 0.5 * escala, 0.8 * escala)
  o.restore()
  o.drawImage(chapa('#cdbff0'), 0, 0)
  o.drawImage(arte, 0, 0)
  return { arte: pronta, escala, ancora: [-ox / w, -oy / h] }
}
