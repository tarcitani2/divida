// Fundos de 400 por 480, que se repetem espelhados: o que toca a borda precisa ser igual nos dois lados.
import { enche, linhaReta, noite, oval, papel, retangulo, risco, sorteio, tom } from '../ilha/tinta.js'
import { curva } from './traco.js'

const tabua = (g, y, cor) => {
  enche(g, retangulo(0, y, 400, 480 - y), noite(cor))
  for (let i = 0; i < 4; i++) risco(g, [[0, y + 22 + i * 26], [400, y + 22 + i * 26]], { largura: 1.8, cor: tom(noite(cor), -0.45), semente: i + 3 })
}
const janela = (g, x, y, w, h) => {
  papel(g, retangulo(x, y, w, h), '#b98a55', { largura: 2.6 })
  enche(g, retangulo(x + 7, y + 7, w - 14, h - 14), '#241a66')
  enche(g, oval(x + w * 0.68, y + h * 0.34, 9), '#ffe9b0')
  for (const [a, b] of [[0.2, 0.3], [0.42, 0.6], [0.8, 0.7], [0.28, 0.76]]) enche(g, oval(x + w * a, y + h * b, 1.4), '#fffaf0')
  risco(g, [[x + w / 2, y + 5], [x + w / 2, y + h - 5]], { largura: 4 })
  risco(g, [[x + 5, y + h / 2], [x + w - 5, y + h / 2]], { largura: 4 })
}
export const fundos = {
  'parede-azulejo': { desc: 'Parede de azulejo e piso xadrez', etiquetas: ['fundo', 'interno', 'cozinha', 'banheiro'], pinta(g) {
    enche(g, retangulo(0, 0, 400, 480), noite('#6fb8c8'))
    const r = sorteio(9)
    for (let y = 0; y < 9; y++) for (let x = 0; x < 10; x++) if (r() < 0.22) enche(g, retangulo(x * 40 + 2, y * 40 - 22, 36, 36), tom(noite('#6fb8c8'), r() < 0.5 ? 0.16 : -0.16))
    for (let x = 0; x <= 10; x++) risco(g, [[x * 40, 0], [x * 40, 340]], { largura: 1.8, cor: tom(noite('#6fb8c8'), -0.4), semente: x + 2 })
    for (let y = 0; y < 9; y++) risco(g, [[0, y * 40 + 16], [400, y * 40 + 16]], { largura: 1.8, cor: tom(noite('#6fb8c8'), -0.4), semente: y + 20 })
    enche(g, retangulo(0, 232, 400, 14), noite('#f2ae2e'))
    for (const y of [231, 246]) risco(g, [[0, y], [400, y]], { largura: 2.4 })
    enche(g, retangulo(0, 340, 400, 140), noite('#efe8f6'))
    for (let l = 0; l < 5; l++) for (let c = 0; c < 10; c++) if ((l + c) % 2) enche(g, retangulo(c * 40, 340 + l * 28, 40, 28), noite('#4a4470'))
    risco(g, [[0, 340], [400, 340]], { largura: 3.4 })
  } },
  'parede-escritorio': { desc: 'Escritório de noite, com janela e carpete', etiquetas: ['fundo', 'interno', 'trabalho', 'banco', 'escritorio'], pinta(g) {
    enche(g, retangulo(0, 0, 400, 480), noite('#4f7f7a'))
    enche(g, retangulo(0, 250, 400, 92), noite('#8a5a3c'))
    for (let x = 0; x <= 8; x++) risco(g, [[x * 50, 254], [x * 50, 340]], { largura: 2, cor: tom(noite('#8a5a3c'), -0.45), semente: x + 3 })
    risco(g, [[0, 251], [400, 251]], { largura: 3.4 })
    janela(g, 34, 92, 112, 124)
    janela(g, 254, 92, 112, 124)
    enche(g, retangulo(0, 342, 400, 138), noite('#5a4a8a'))
    const r = sorteio(4)
    for (let i = 0; i < 90; i++) enche(g, oval(r() * 400, 350 + r() * 125, 2.2, 1.3), tom(noite('#5a4a8a'), r() < 0.5 ? 0.18 : -0.3))
    risco(g, [[0, 342], [400, 342]], { largura: 3.4 })
  } },
  'parede-boteco': { desc: 'Boteco com prateleira de garrafas', etiquetas: ['fundo', 'interno', 'bar', 'restaurante', 'boteco'], pinta(g) {
    enche(g, retangulo(0, 0, 400, 480), noite('#c0563e'))
    for (let x = 0; x < 10; x++) if (x % 2) enche(g, retangulo(x * 40, 0, 40, 340), tom(noite('#c0563e'), -0.14))
    for (const y of [150, 230]) {
      const r = sorteio(y)
      for (let x = 22; x < 390; x += 24) {
        const cor = ['#2f8f5a', '#e6c48c', '#8a5a34', '#56b6d6', '#f2ae2e'][Math.floor(r() * 5)]
        const h = 28 + r() * 16
        papel(g, curva([[x - 7, y], [x - 7, y - h * 0.62], [x - 3, y - h * 0.8], [x - 3, y - h], [x + 3, y - h], [x + 3, y - h * 0.8], [x + 7, y - h * 0.62], [x + 7, y]], true), cor, { semente: x, largura: 1.9 })
      }
      enche(g, retangulo(0, y, 400, 10), noite('#8a5a34'))
      for (const d of [0, 10]) risco(g, [[0, y + d], [400, y + d]], { largura: 2.4 })
    }
    tabua(g, 340, '#8a5a3c')
    risco(g, [[0, 340], [400, 340]], { largura: 3.4 })
  } },
  praia: { desc: 'Praia de noite: mar, espuma e areia', etiquetas: ['fundo', 'externo', 'mar', 'areia', 'ferias'], pinta(g) {
    enche(g, retangulo(0, 214, 400, 130), '#1d4a8c')
    for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) risco(g, curva([[k * 110 + (i % 2) * 50 + 8, 236 + i * 21], [k * 110 + (i % 2) * 50 + 22, 231 + i * 21], [k * 110 + (i % 2) * 50 + 36, 236 + i * 21]], false, 2), { largura: 2.2, cor: i > 2 ? '#56b6d6' : '#2a74b4' })
    risco(g, [[0, 214], [400, 214]], { largura: 2.6 })
    const beira = Array.from({ length: 41 }, (_, i) => [i * 10, 338 + Math.cos((i / 40) * Math.PI * 4) * 6])
    enche(g, [...beira.map(([x, y]) => [x, y - 9]), [400, 480], [0, 480]], '#bfe6f0')
    enche(g, [...beira, [400, 480], [0, 480]], noite('#f3c980'))
    risco(g, beira, { largura: 2.4 })
    const r = sorteio(6)
    for (let i = 0; i < 60; i++) enche(g, oval(r() * 400, 360 + r() * 118, 2, 1.2), tom(noite('#f3c980'), -0.3))
  } },
  quintal: { desc: 'Quintal com cerca de madeira e grama', etiquetas: ['fundo', 'externo', 'casa', 'roca', 'jardim'], pinta(g) {
    for (let x = 0; x < 10; x++) papel(g, linhaReta([[x * 40 + 4, 350], [x * 40 + 4, 236], [x * 40 + 20, 220], [x * 40 + 36, 236], [x * 40 + 36, 350]]), '#c99a5e', { semente: x + 2, largura: 2.2 })
    for (const y of [256, 306]) papel(g, retangulo(-6, y, 412, 11), '#b98a55', { semente: y, largura: 2.2, crua: false })
    const topo = Array.from({ length: 81 }, (_, i) => [i * 5, 336 + (i % 2 ? -7 : 2)])
    enche(g, [...topo, [400, 480], [0, 480]], noite('#57b85e'))
    risco(g, topo, { largura: 2.4 })
    const r = sorteio(12)
    for (let i = 0; i < 34; i++) { const [x, y] = [r() * 400, 362 + r() * 110]; risco(g, [[x - 4, y - 7], [x, y], [x + 4, y - 7]], { largura: 1.8, cor: tom(noite('#57b85e'), -0.4) }) }
  } },
}
