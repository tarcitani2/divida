// Peças dos minigames.
import { curva } from './traco.js'
import { CONTORNO, enche, linhaReta, oval, papel, retangulo, risco } from '../ilha/tinta.js'

const PAPEL = '#fffaf0'
export const jogos = {
  bomba: { desc: 'Bomba redonda com pavio, em forma de batata', etiquetas: ['explode', 'perigo', 'minigame', 'batata', 'pavio'], caixa: [-28, -44, 30, 26], pinta(g) {
    risco(g, curva([[8, -20], [12, -32], [22, -30], [24, -38]], false, 0.6), { largura: 5 })
    risco(g, curva([[8, -20], [12, -32], [22, -30], [24, -38]], false, 0.6), { largura: 2.4, cor: '#e6c48c' })
    papel(g, curva([[-24, 4], [-20, -14], [-2, -22], [16, -18], [25, 0], [18, 18], [-4, 23], [-20, 17]], true), '#7a4a3a', { largura: 2.4 })
    for (const [x, y] of [[-12, -8], [6, 12], [14, -4], [-8, 12]]) enche(g, oval(x, y, 2.6, 1.6), '#4a2a34')
    for (const s of [-1, 1]) { enche(g, oval(s * 6 + 1, -2, 3.4, 4.2), PAPEL); risco(g, oval(s * 6 + 1, -2, 3.4, 4.2), { largura: 1.2, fechado: true }); enche(g, oval(s * 6 + 1, -1, 1.5), CONTORNO) }
    risco(g, curva([[-5, 9], [1, 6], [7, 9]], false, 0.5), { largura: 1.8 })
  } },
  faisca: { desc: 'Faísca de pavio', etiquetas: ['fogo', 'explode', 'brilho', 'efeito'], grupo: 'efeito', caixa: [-14, -14, 14, 14], pinta(g) {
    const estrela = (r, q) => linhaReta(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, d = i % 2 ? q : r; return [Math.cos(a) * d, Math.sin(a) * d] }))
    papel(g, estrela(12, 5.5), '#ffc23c', { largura: 1.6, crua: true, tremor: 0.3 })
    enche(g, estrela(6, 3), PAPEL)
  } },
  estouro: { desc: 'Explosão grande de papel', etiquetas: ['explode', 'bum', 'efeito', 'bomba'], grupo: 'efeito', caixa: [-74, -66, 74, 66], pinta(g) {
    const ponta = (r, q, n, s) => linhaReta(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2, d = (i % 2 ? q : r) * (1 + Math.sin(i * s) * 0.12); return [Math.cos(a) * d * 1.1, Math.sin(a) * d] }))
    papel(g, ponta(60, 38, 11, 2.3), '#e2434b', { largura: 2.8, crua: true })
    papel(g, ponta(44, 27, 10, 1.7), '#ffc23c', { largura: 2, crua: true, semente: 3 })
    papel(g, ponta(25, 15, 9, 2.9), PAPEL, { largura: 1.6, crua: true, semente: 5 })
  } },
  onibus: { desc: 'Ônibus de linha visto de lado, porta aberta', etiquetas: ['rua', 'transito', 'transporte', 'cidade', 'minigame'], grupo: 'veiculo', caixa: [-132, -122, 132, 20], pinta(g) {
    papel(g, curva([[-126, -12], [-128, -100], [-118, -118], [112, -118], [126, -104], [128, -12]], true, 0.4), '#f2ae2e', { largura: 3 })
    papel(g, retangulo(-126, -44, 252, 10), '#e2434b', { semente: 4, largura: 2 })
    for (let i = 0; i < 4; i++) papel(g, retangulo(-114 + i * 38, -102, 32, 40), i % 2 ? '#ffe68a' : '#7fd3ee', { semente: i + 6, largura: 2.2 })
    papel(g, retangulo(46, -102, 34, 88), '#241a4e', { largura: 2.4 })
    papel(g, retangulo(90, -102, 32, 46), '#7fd3ee', { semente: 12, largura: 2.4 })
    papel(g, oval(120, -24, 6, 7), '#ffe68a', { largura: 1.8 })
    for (const x of [-78, 14]) enche(g, oval(x, -6, 26, 24), CONTORNO)
  } },
  conta: { desc: 'Conta de restaurante comprida', etiquetas: ['papel', 'restaurante', 'pagar', 'boteco', 'minigame', 'dinheiro'], caixa: [-19, -40, 19, 36], pinta(g) {
    papel(g, linhaReta([[-15, -37], [15, -37], [16, 30], [10, 26], [5, 32], [0, 26], [-5, 32], [-10, 26], [-15, 31]]), PAPEL, { largura: 2, tremor: 0.4 })
    for (let i = 0; i < 6; i++) { risco(g, [[-10, -28 + i * 7], [2 - (i % 3) * 2, -28 + i * 7]], { largura: 1.4, cor: '#7a6aa8' }); risco(g, [[7, -28 + i * 7], [11, -28 + i * 7]], { largura: 1.4, cor: '#7a6aa8' }) }
    risco(g, [[-10, 15], [11, 15]], { largura: 2.4, cor: '#e2434b' })
  } },
  mesa: { desc: 'Mesa de bar com toalha xadrez', etiquetas: ['movel', 'boteco', 'restaurante', 'bar', 'comida'], grupo: 'movel', caixa: [-92, -66, 92, 4], pinta(g) {
    for (const x of [-66, 66]) papel(g, retangulo(x - 5, -40, 10, 42), '#8a5a34', { semente: x + 80, largura: 2.2 })
    papel(g, linhaReta([[-84, -60], [84, -60], [90, -32], [76, -24], [60, -32], [44, -24], [28, -32], [12, -24], [-4, -32], [-20, -24], [-36, -32], [-52, -24], [-68, -32], [-80, -24], [-90, -32]]), PAPEL, { largura: 2.4 })
    g.save()
    g.beginPath(); linhaReta([[-83, -58], [83, -58], [88, -34], [-88, -34]]).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip()
    for (let i = -6; i < 7; i++) enche(g, linhaReta([[i * 14 - 3, -60], [i * 14 + 4, -60], [i * 15 + 4, -30], [i * 15 - 3, -30]]), 'rgba(226,67,75,.62)')
    for (const y of [-54, -43]) enche(g, retangulo(-90, y, 180, 5), 'rgba(226,67,75,.62)')
    g.restore()
  } },
}
