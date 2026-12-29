// O chão: mar, ilha, terreno de cada zona e a trilha com as casas. Sai dividido em quatro.
import { curva, paraTela, vista, ZONAS } from './forma.js'
import { caixa, caminho, CONTORNO, enche, noite, papel, retangulo, risco, sorteio, tela, treme } from './tinta.js'
import { pintaCasa } from './pecas.js'

const VOLTA = Math.PI * 2
/** Folga de mar em volta da ilha. */
const MAR = [330, 230]
/** No voo, só o bastante para a espuma: o resto do mar é do próprio voo. */
const MAR_DA_PLANTA = [70, 70]
const BARRANCO = 16

const fazTerreno = () => ZONAS.map(({ centro, raio }, i) => {
  const r = sorteio(i * 9 + 3)
  const beira = Array.from({ length: 13 }, (_, n) => {
    const t = (n / 13) * VOLTA
    const k = 1 + r() * 0.13
    return paraTela(centro[0] + Math.cos(t) * raio[0] * k, centro[1] + Math.sin(t) * raio[1] * k)
  })
  return curva(beira, true, 2.5)
})
/** Área pintada, em pixels do mapa: x, y, largura, altura. */
const areaDe = (terreno) => {
  const [x0, y0, x1, y1] = caixa(terreno.flat())
  const [mx, my] = vista.planta ? MAR_DA_PLANTA : MAR
  return [Math.floor(x0 - mx), Math.floor(y0 - my), Math.ceil(x1 - x0 + mx * 2), Math.ceil(y1 - y0 + my * 2)]
}

const DETALHE = {
  centrao: (g, x, y, k) => risco(g, [[x - 6, y], [x, y - 3.6], [x + 6, y]], { largura: 0.9, cor: '#a59cb4', semente: k }),
  praia: (g, x, y, k, r) => enche(g, [[x, y], [x + 1.4 + r(), y], [x + 1.2, y + 1.3], [x, y + 1.2]], ['#c89a52', '#fff3cf', '#b5803f'][k % 3]),
  morro: (g, x, y, k) => risco(g, [[x - 5, y], [x, y + 2], [x + 5, y]], { largura: 1.5, cor: '#a8562f', semente: k }),
  roca: (g, x, y, k) => risco(g, [[x - 3, y], [x - 2, y - 5], [x, y], [x + 2, y - 6], [x + 3, y]], { largura: 1.2, cor: '#3f7f38', semente: k }),
}
const QUANTOS = { centrao: 230, praia: 800, morro: 160, roca: 240 }

function pintaMar(g, terreno, [X, Y, W, H]) {
  if (vista.planta) enche(g, retangulo(X, Y, W, H), '#1d4a8c')
  else papel(g, retangulo(X, Y, W, H), '#1d4a8c', { largura: 0, crua: true, semente: 2, tremor: 0 })
  const r = sorteio(8)
  for (let i = 0; i < (vista.planta ? 0 : 650); i++) {
    const [a, b] = [X + r() * W, Y + r() * H]
    risco(g, [[a - 8, b], [a - 4, b - 3], [a, b], [a + 4, b - 3], [a + 8, b]], { largura: 1.5, cor: i % 3 ? '#4f8fc0' : '#2f7c9b', semente: i })
  }
  g.lineJoin = 'round'
  for (const [largura, cor] of [[52, '#2a74b4'], [26, '#56b6d6']])
    for (const t of terreno) {
      caminho(g, t.map(([x, y]) => [x, y + 12]))
      g.strokeStyle = cor
      g.lineWidth = largura
      g.stroke()
    }
}

function pintaTerra(g, terreno) {
  if (!vista.planta) for (const t of terreno) papel(g, t.map(([x, y]) => [x, y + BARRANCO]), '#a57a48', { largura: 2.4, semente: 3 })
  if (!vista.planta) for (const t of terreno)
    t.forEach(([x, y], i) => i % 5 === 0 && risco(g, [[x, y + 2], [x + (i % 2 ? 1.6 : -1.6), y + 9], [x, y + 15]], { largura: 1, cor: '#6f4726', semente: i }))
  ZONAS.forEach(({ id, cor }, i) => {
    const t = terreno[i]
    papel(g, t, cor, { semente: i + 1, largura: 2.6 })
    g.save()
    caminho(g, treme(t, i + 1, 0.5))
    g.clip()
    const [a, b, c, d] = caixa(t)
    const r = sorteio(i + 20)
    for (let k = 0; k < QUANTOS[id]; k++) DETALHE[id](g, a + r() * (c - a), b + r() * (d - b), k, r)
    g.restore()
  })
}

function pintaTrilha(g, trechos, mapa) {
  const noChao = Object.values(trechos).flatMap((t) => {
    const linha = t.linha.map(([a, b]) => paraTela(a, b))
    // a passarela só encosta no chão nas pontas
    return t.alta ? [linha.slice(0, 14), linha.slice(-14)] : [linha]
  })
  for (const [largura, cor] of [[28, '#241a4e'], [22, noite('#dcbf86')]])
    for (const l of noChao) {
      caminho(g, l, false)
      Object.assign(g, { strokeStyle: cor, lineWidth: largura, lineCap: 'round', lineJoin: 'round' })
      g.stroke()
    }
  g.setLineDash([0.1, 7])
  for (const l of noChao) {
    caminho(g, l, false)
    Object.assign(g, { strokeStyle: '#a98a52', lineWidth: 2.6 })
    g.stroke()
  }
  g.setLineDash([])
  for (const { id, casas } of mapa.trechos) {
    if (trechos[id].alta) {
      // sombra da passarela no chão
      g.save()
      caminho(g, trechos[id].linha.map(([a, b]) => paraTela(a, b)), false)
      Object.assign(g, { strokeStyle: CONTORNO, globalAlpha: 0.22, lineWidth: 20 })
      g.stroke()
      g.restore()
    }
    casas.forEach((tipo, i) => {
      if (trechos[id].alta) return
      g.save()
      g.translate(...paraTela(...trechos[id].casas[i]))
      if (vista.planta) g.scale(1, 12.6 / 7.8) // de cima, a ficha é redonda
      pintaCasa(g, tipo)
      g.restore()
    })
  }
}

function pintaTudo(trechos, mapa, escala) {
  const terreno = fazTerreno()
  const area = areaDe(terreno)
  const [X, Y, W, H] = area
  const inteiro = tela(W * escala, H * escala)
  const g = inteiro.getContext('2d')
  g.scale(escala, escala)
  g.translate(-X, -Y)
  pintaMar(g, terreno, area)
  pintaTerra(g, terreno)
  pintaTrilha(g, trechos, mapa)
  return { inteiro, area }
}

/** O chão do jogo, em quatro partes, e a área que ele cobre. */
export function pintaChao(trechos, mapa, escala) {
  const { inteiro, area } = pintaTudo(trechos, mapa, escala)
  const [w, h] = [Math.ceil(inteiro.width / 2), Math.ceil(inteiro.height / 2)]
  const partes = [0, 1, 2, 3].map((i) => {
    const parte = tela(w, h)
    parte.getContext('2d').drawImage(inteiro, -(i % 2) * w, -(i >> 1) * h)
    return parte
  })
  return { partes, area }
}

/** A ilha vista de cima, para o voo do menu. */
export function pintaPlanta(trechos, mapa, largura) {
  vista.planta = true
  const area = areaDe(fazTerreno())
  const { inteiro } = pintaTudo(trechos, mapa, largura / area[2])
  vista.planta = false
  return { inteiro, area }
}
