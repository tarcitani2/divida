// Coisas de casa e de festa. A âncora fica no centro, ou no chão para o que fica em pé.
import { CONTORNO, enche, escreve, linhaReta, oval, papel, retangulo, risco } from '../ilha/tinta.js'
import { curva } from './traco.js'

const [PAPEL, ESCURO, MADEIRA] = ['#fffaf0', '#33222b', '#b98a55']

export const casa = {
  chuveiro: { desc: 'Chuveiro elétrico soltando faísca', etiquetas: ['banheiro', 'agua', 'eletrico', 'conserto'], caixa: [-34, -58, 34, 42], pinta(g) {
    papel(g, retangulo(-5, -56, 10, 34), '#cfd3e8', { largura: 2.2 })
    papel(g, curva([[-24, 6], [-20, -20], [0, -28], [20, -20], [24, 6]], true), PAPEL, { largura: 2.6 })
    papel(g, retangulo(-28, 4, 56, 9), '#8d8fd0', { largura: 2.2 })
    papel(g, linhaReta([[-6, -20], [6, -20], [1, -11], [8, -11], [-5, 3], [-1, -7], [-8, -7]]), '#ffc23c', { largura: 1.4, crua: true })
    for (const [x, y] of [[-18, 24], [-4, 32], [9, 22], [20, 34]]) papel(g, curva([[x, y - 6], [x + 4, y + 2], [x, y + 6], [x - 4, y + 2]], true, 1.5), '#56b6d6', { largura: 1.4 })
  } },
  televisao: { desc: 'Televisão com antena e chuvisco', etiquetas: ['sala', 'eletronico', 'tela'], grupo: 'movel', caixa: [-50, -98, 50, 4], pinta(g) {
    for (const s of [-1, 1]) risco(g, [[0, -72], [s * 22, -94]], { largura: 2.6 })
    for (const x of [-28, 28]) papel(g, retangulo(x - 4, -8, 8, 10), ESCURO, { largura: 1.8 })
    papel(g, retangulo(-46, -74, 92, 66), MADEIRA, { largura: 2.8 })
    papel(g, curva([[-38, -64], [-6, -68], [24, -64], [27, -40], [24, -18], [-6, -14], [-38, -18], [-41, -40]], true), '#7fd3ee', { largura: 2.2 })
    for (let i = 0; i < 5; i++) risco(g, [[-32 + (i % 2) * 8, -56 + i * 9], [12 - (i % 3) * 7, -56 + i * 9]], { largura: 2, cor: '#fffaf0' })
    for (const y of [-54, -38]) papel(g, oval(36, y, 4.6), '#e2434b', { largura: 1.5 })
  } },
  cama: { desc: 'Cama desarrumada com travesseiro', etiquetas: ['quarto', 'sono', 'dormir'], grupo: 'movel', caixa: [-86, -76, 86, 4], pinta(g) {
    papel(g, curva([[-82, 0], [-82, -62], [-74, -72], [-64, -62], [-64, 0]], true, 2), MADEIRA, { largura: 2.6 })
    papel(g, retangulo(66, -36, 14, 36), MADEIRA, { semente: 3, largura: 2.4 })
    papel(g, retangulo(-66, -30, 134, 20), PAPEL, { semente: 4, largura: 2.4 })
    papel(g, curva([[-62, -32], [-56, -50], [-28, -50], [-24, -32]], true, 2), PAPEL, { semente: 6, largura: 2.2 })
    papel(g, curva([[-22, -34], [0, -46], [30, -38], [68, -40], [70, -10], [40, -4], [0, -8], [-24, -6]], true), '#6a4ac0', { semente: 7, largura: 2.6 })
    for (const [x, y] of [[0, -26], [26, -20], [50, -28]]) enche(g, oval(x, y, 4), '#ffc23c')
  } },
  porta: { desc: 'Porta caindo do batente', etiquetas: ['casa', 'reforma', 'entrada'], grupo: 'movel', caixa: [-34, -128, 34, 4], pinta(g) {
    papel(g, retangulo(-30, -124, 60, 124), '#2f8f8f', { largura: 2.8 })
    for (const y of [-112, -56]) papel(g, retangulo(-20, y, 40, 44), '#3fa8a0', { semente: y + 200, largura: 1.8 })
    papel(g, oval(20, -62, 4.6), '#ffc23c', { largura: 1.8 })
  } },
  cofre: { desc: 'Cofre pesado de disco', etiquetas: ['dinheiro', 'banco', 'heranca', 'segredo', 'tesouro'], caixa: [-46, -80, 46, 4], pinta(g) {
    for (const x of [-30, 30]) papel(g, retangulo(x - 7, -8, 14, 9), ESCURO, { largura: 2 })
    papel(g, retangulo(-42, -76, 84, 70), '#7a7fa8', { largura: 3 })
    papel(g, retangulo(-33, -67, 66, 52), '#9a9fd0', { semente: 3, largura: 2.2 })
    papel(g, oval(-4, -41, 15), '#cfd3e8', { largura: 2.2 })
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; risco(g, [[-4 + Math.cos(a) * 9, -41 + Math.sin(a) * 9], [-4 + Math.cos(a) * 13, -41 + Math.sin(a) * 13]], { largura: 1.6 }) }
    enche(g, oval(-4, -41, 3), CONTORNO)
    papel(g, retangulo(20, -50, 6, 18), '#ffc23c', { largura: 1.8 })
  } },
  dinheiro: { desc: 'Maço de dinheiro com cinta', etiquetas: ['nota', 'pagar', 'salario', 'premio', 'banco'], caixa: [-42, -28, 42, 28], pinta(g) {
    for (const [d, s] of [[6, 2], [3, 3], [0, 4]]) papel(g, retangulo(-37 + d, -21 + d, 70, 38), '#59b060', { semente: s, largura: 2 })
    papel(g, oval(-2, -2, 12), '#8fd08a', { largura: 1.6 })
    escreve(g, 'R$', -2, -1, 15, CONTORNO)
    papel(g, retangulo(-30, -21, 9, 38), '#f2ae2e', { semente: 6, largura: 1.8 })
  } },
  envelope: { desc: 'Envelope lacrado com ar de má notícia', etiquetas: ['carta', 'correio', 'multa', 'papel', 'segredo'], caixa: [-46, -32, 46, 32], pinta(g) {
    papel(g, retangulo(-42, -27, 84, 54), '#f0dfb8', { largura: 2.4 })
    risco(g, linhaReta([[-41, -26], [0, 6], [41, -26]], false), { largura: 2.4 })
    papel(g, oval(0, 5, 9), '#e2434b', { largura: 2 })
    escreve(g, '!', 0, 6, 15, PAPEL)
  } },
  caixa: { desc: 'Caixa de papelão aberta', etiquetas: ['papelao', 'mudanca', 'entrega', 'encomenda', 'negocio'], caixa: [-48, -66, 48, 4], pinta(g) {
    papel(g, linhaReta([[-36, -44], [-46, -62], [-6, -56], [0, -44]]), '#c99a5e', { semente: 3, largura: 2.2 })
    papel(g, linhaReta([[36, -44], [46, -60], [8, -58], [0, -44]]), '#c99a5e', { semente: 5, largura: 2.2 })
    papel(g, retangulo(-37, -45, 74, 45), '#b98a55', { largura: 2.6 })
    papel(g, retangulo(-6, -45, 12, 20), '#e6cf9c', { largura: 1.6 })
  } },
  mala: { desc: 'Mala de viagem com adesivos', etiquetas: ['viagem', 'aeroporto', 'bagagem', 'ferias'], caixa: [-46, -82, 46, 4], pinta(g) {
    papel(g, curva([[-15, -62], [-15, -78], [15, -78], [15, -62], [8, -62], [8, -70], [-8, -70], [-8, -62]], true, 2), ESCURO, { largura: 2 })
    for (const x of [-28, 28]) enche(g, oval(x, -3, 6), CONTORNO)
    papel(g, curva([[-41, -10], [-41, -58], [-34, -64], [34, -64], [41, -58], [41, -10], [34, -4], [-34, -4]], true), '#d9704f', { largura: 2.8 })
    for (const x of [-26, 20]) papel(g, retangulo(x, -63, 7, 58), '#8a3f30', { semente: x + 40, largura: 1.7 })
    papel(g, oval(2, -40, 9), '#7fd3ee', { largura: 1.6 })
    papel(g, linhaReta([[-8, -24], [12, -28], [13, -16], [-7, -12]]), '#ffe68a', { largura: 1.5 })
  } },
  bolo: { desc: 'Bolo de festa com vela', etiquetas: ['festa', 'aniversario', 'comida', 'doce'], caixa: [-44, -84, 44, 4], pinta(g) {
    papel(g, retangulo(-3, -74, 6, 18), '#7fd3ee', { largura: 1.6 })
    papel(g, curva([[0, -84], [5, -76], [0, -72], [-5, -76]], true, 1.5), '#ffc23c', { largura: 1.4, crua: true })
    papel(g, retangulo(-24, -56, 48, 26), '#f3a6b8', { largura: 2.4 })
    papel(g, retangulo(-36, -32, 72, 32), '#8a5a34', { semente: 4, largura: 2.6 })
    papel(g, curva([[-37, -34], [37, -34], [36, -22], [27, -14], [18, -23], [8, -12], [-3, -23], [-14, -13], [-25, -23], [-36, -16]], true), PAPEL, { largura: 2 })
    for (const x of [-16, 0, 16]) papel(g, oval(x, -57, 4.4), '#e2434b', { largura: 1.5 })
  } },
  presente: { desc: 'Presente com laço enorme', etiquetas: ['festa', 'casamento', 'aniversario', 'surpresa'], caixa: [-42, -84, 42, 4], pinta(g) {
    papel(g, retangulo(-34, -48, 68, 48), '#20a88f', { largura: 2.6 })
    papel(g, retangulo(-38, -58, 76, 14), '#28c0a4', { semente: 3, largura: 2.4 })
    papel(g, retangulo(-7, -58, 14, 58), '#e2434b', { semente: 4, largura: 1.8 })
    for (const s of [-1, 1]) papel(g, curva([[0, -58], [s * 10, -80], [s * 28, -76], [s * 22, -60]], true), '#e2434b', { semente: s + 6, largura: 2.2 })
    papel(g, oval(0, -60, 7), '#ef7a80', { largura: 2 })
  } },
  pizza: { desc: 'Pizza gigante com uma fatia faltando', etiquetas: ['comida', 'restaurante', 'rodizio', 'jantar'], caixa: [-46, -46, 46, 46], pinta(g) {
    const arco = (r) => [[0, 0], ...Array.from({ length: 34 }, (_, i) => { const a = -0.35 + (i / 33) * 5.5; return [Math.cos(a) * r, Math.sin(a) * r] })]
    papel(g, linhaReta(arco(42)), '#d99a4e', { largura: 2.6 })
    papel(g, linhaReta(arco(34)), '#ffd257', { semente: 3, largura: 1.6 })
    for (const [x, y] of [[-16, -16], [8, 20], [-20, 12], [14, -18], [-4, -26], [-4, 6]]) papel(g, oval(x, y, 6), '#d8432f', { semente: x + 30, largura: 1.4 })
    for (const [x, y] of [[-26, -4], [2, -10], [-10, 26], [22, 14]]) enche(g, oval(x, y, 3, 1.8), '#2f7d3a')
  } },
  notebook: { desc: 'Notebook aberto', etiquetas: ['computador', 'internet', 'curso', 'trabalho', 'escritorio'], caixa: [-48, -62, 48, 4], pinta(g) {
    papel(g, linhaReta([[-34, -58], [34, -58], [37, -12], [-37, -12]]), '#4a4470', { largura: 2.6 })
    enche(g, linhaReta([[-28, -52], [28, -52], [30, -18], [-30, -18]]), '#7fd3ee')
    papel(g, linhaReta([[-6, -44], [12, -35], [-6, -26]]), PAPEL, { largura: 1.8 })
    papel(g, linhaReta([[-38, -12], [38, -12], [45, 0], [-45, 0]]), '#cfd3e8', { semente: 4, largura: 2.4 })
    papel(g, retangulo(-10, -5, 20, 4), '#9a9fd0', { largura: 1.1 })
  } },
  vaso: { desc: 'Vaso antigo e muito feio', etiquetas: ['antiguidade', 'brecho', 'decoracao', 'quebra'], caixa: [-34, -92, 34, 4], pinta(g) {
    for (const s of [-1, 1]) risco(g, curva([[s * 12, -70], [s * 30, -66], [s * 26, -42]], false, 2), { largura: 5 })
    papel(g, curva([[-14, 0], [-28, -30], [-24, -52], [-10, -66], [-15, -86], [15, -86], [10, -66], [24, -52], [28, -30], [14, 0]], true), '#3f78b8', { largura: 2.8 })
    risco(g, curva([[-26, -34], [-12, -42], [0, -34], [12, -42], [26, -34]], false, 2), { largura: 3, cor: '#ffe68a' })
    for (const s of [-1, 1]) enche(g, oval(s * 9, -56, 2.6), PAPEL)
    risco(g, curva([[-8, -20], [0, -14], [8, -20]], false, 2), { largura: 2.6, cor: '#fffaf0' })
  } },
  churrasqueira: { desc: 'Churrasqueira acesa com espetinhos', etiquetas: ['comida', 'carne', 'brasa', 'festa', 'fogo'], caixa: [-50, -92, 50, 4], pinta(g) {
    for (const s of [-1, 1]) risco(g, [[s * 18, -38], [s * 30, 0]], { largura: 4 })
    for (const x of [-22, 0, 22]) papel(g, curva([[x - 7, -56], [x - 4, -70], [x, -84], [x + 5, -68], [x + 7, -56]], true, 2), '#ee8a35', { semente: x + 30, largura: 1.7, crua: true })
    for (const x of [-26, -4, 18]) { risco(g, [[x - 8, -62], [x + 18, -58]], { largura: 2 }); for (const d of [-2, 6]) papel(g, oval(x + d, -61 + d * 0.1, 5, 4), '#8a3f30', { semente: x + d + 40, largura: 1.4 }) }
    papel(g, curva([[-44, -56], [44, -56], [36, -38], [16, -30], [-16, -30], [-36, -38]], true), '#4a4470', { largura: 2.8 })
  } },
}
