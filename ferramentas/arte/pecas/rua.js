// Bichos, veículos e o que acontece da porta para fora.
import { CONTORNO, enche, escreve, linhaReta, oval, papel, retangulo, risco } from '../ilha/tinta.js'
import { curva } from './traco.js'

const [PAPEL, ESCURO] = ['#fffaf0', '#33222b']
const olho = (g, x, y, r = 3.4) => { enche(g, oval(x, y, r), PAPEL); risco(g, oval(x, y, r), { largura: 1.3, fechado: true }); enche(g, oval(x + r * 0.25, y, r * 0.45), CONTORNO) }
const pneu = (g, x, y, r) => { papel(g, oval(x, y, r), ESCURO, { largura: 2.4 }); papel(g, oval(x, y, r * 0.45), '#cfd3e8', { largura: 1.5 }) }

export const rua = {
  pombo: { desc: 'Pombo com cara de dono da praça', etiquetas: ['bicho', 'praca', 'passaro', 'sujeira', 'animal'], caixa: [-40, -56, 36, 4], pinta(g) {
    for (const x of [-4, 6]) risco(g, linhaReta([[x, -10], [x, -1], [x + 6, 0]], false), { largura: 2.4, cor: '#d9704f' })
    papel(g, curva([[-36, -18], [-18, -28], [2, -34], [10, -50], [20, -53], [28, -44], [24, -30], [18, -14], [0, -8], [-18, -12]], true), '#8d93b8', { largura: 2.6 })
    papel(g, curva([[-28, -20], [-8, -28], [8, -24], [0, -14], [-14, -13]], true), '#6a6f98', { semente: 4, largura: 2 })
    papel(g, curva([[8, -36], [25, -34], [22, -26], [6, -28]], true), '#3fa8a0', { semente: 5, largura: 1.5 })
    papel(g, linhaReta([[27, -46], [35, -42], [26, -40]]), '#f2ae2e', { largura: 1.6 })
    olho(g, 20, -45, 3.2)
  } },
  cachorro: { desc: 'Cachorro caramelo de língua para fora', etiquetas: ['bicho', 'caramelo', 'vira-lata', 'animal', 'casa'], caixa: [-48, -66, 46, 4], pinta(g) {
    risco(g, curva([[-32, -32], [-44, -44], [-38, -56]], false, 2), { largura: 7 }); risco(g, curva([[-32, -32], [-44, -44], [-38, -56]], false, 2), { largura: 3.6, cor: '#d99a4e' })
    for (const x of [-28, -16, 6, 18]) papel(g, retangulo(x, -16, 8, 16), '#c98a3e', { semente: x + 40, largura: 2 })
    papel(g, curva([[-36, -14], [-36, -34], [-10, -38], [20, -36], [26, -16], [0, -10]], true), '#e0a050', { largura: 2.6 })
    papel(g, curva([[8, -36], [10, -56], [26, -62], [38, -52], [44, -40], [34, -32], [18, -30]], true), '#e0a050', { semente: 4, largura: 2.6 })
    papel(g, curva([[14, -58], [4, -54], [4, -38], [14, -42]], true), '#a8682e', { semente: 5, largura: 2 })
    papel(g, curva([[32, -34], [38, -34], [38, -22], [33, -22]], true, 2), '#ef7a80', { largura: 1.6 })
    enche(g, oval(43, -43, 4, 3.2), CONTORNO)
    olho(g, 25, -50)
  } },
  tartaruga: { desc: 'Tartaruga de corrida com número', etiquetas: ['bicho', 'corrida', 'aposta', 'lento', 'animal'], caixa: [-46, -52, 52, 4], pinta(g) {
    for (const x of [-24, 14]) papel(g, curva([[x - 7, -12], [x + 7, -12], [x + 9, 0], [x - 5, 0]], true, 2), '#6cb860', { semente: x + 30, largura: 2.1 })
    papel(g, curva([[26, -16], [30, -30], [42, -34], [50, -26], [46, -16], [34, -10]], true), '#6cb860', { largura: 2.4 })
    papel(g, curva([[-38, -10], [-34, -32], [-8, -48], [20, -36], [30, -10]], true), '#2f8f5a', { largura: 2.8 })
    papel(g, oval(-6, -26, 12), PAPEL, { largura: 2 })
    escreve(g, '7', -6, -25, 20, CONTORNO)
    olho(g, 42, -27, 3)
  } },
  peixe: { desc: 'Peixe enorme com cara de espanto', etiquetas: ['mar', 'pescaria', 'praia', 'bicho', 'comida'], caixa: [-58, -32, 52, 32], pinta(g) {
    papel(g, curva([[-30, 0], [-54, -22], [-48, 0], [-54, 22]], true), '#3f9ab8', { semente: 3, largura: 2.4 })
    papel(g, curva([[-34, 0], [-14, -24], [18, -26], [44, -8], [44, 8], [18, 24], [-14, 22]], true), '#56b6d6', { largura: 2.8 })
    papel(g, curva([[-6, 2], [10, -4], [8, 14]], true, 2), '#3f9ab8', { semente: 5, largura: 1.8 })
    papel(g, oval(45, 2, 5, 7), '#ef7a80', { largura: 2 })
    olho(g, 26, -8, 6)
  } },
  moto: { desc: 'Moto velha e valente', etiquetas: ['veiculo', 'transito', 'rua', 'conserto', 'venda'], grupo: 'veiculo', caixa: [-70, -78, 70, 4], pinta(g) {
    pneu(g, -44, -18, 18); pneu(g, 44, -18, 18)
    risco(g, [[44, -18], [28, -62]], { largura: 6 }); risco(g, linhaReta([[18, -68], [30, -64], [36, -72]], false), { largura: 5 })
    papel(g, curva([[-46, -28], [-20, -20], [14, -18], [30, -44], [18, -52], [-4, -44], [-30, -44], [-54, -44]], true), '#2f8f8f', { largura: 2.8 })
    papel(g, curva([[-50, -46], [-28, -56], [0, -48], [-6, -42], [-34, -42]], true), ESCURO, { semente: 4, largura: 2.2 })
    papel(g, oval(35, -52, 7), '#ffe68a', { largura: 2 })
    papel(g, retangulo(-62, -16, 40, 7), '#cfd3e8', { largura: 1.8 })
  } },
  bicicleta: { desc: 'Bicicleta com cestinha', etiquetas: ['veiculo', 'passeio', 'ladeira', 'rua', 'exercicio'], grupo: 'veiculo', caixa: [-64, -78, 66, 4], pinta(g) {
    for (const x of [-38, 38]) { risco(g, oval(x, -20, 19), { largura: 5, fechado: true }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; risco(g, [[x - Math.cos(a) * 17, -20 - Math.sin(a) * 17], [x + Math.cos(a) * 17, -20 + Math.sin(a) * 17]], { largura: 1, cor: '#8d8fd0' }) } }
    for (const [w, cor] of [[7, CONTORNO], [3.6, '#ef5a6a']]) for (const l of [[[-38, -20], [-14, -50], [24, -50], [-2, -20], [-38, -20]], [[-2, -20], [-16, -56]], [[38, -20], [22, -62]]]) risco(g, linhaReta(l, false), { largura: w, cor })
    papel(g, curva([[-28, -58], [-4, -60], [-10, -54], [-24, -53]], true, 2), ESCURO, { largura: 2 })
    risco(g, linhaReta([[22, -62], [18, -68], [32, -70]], false), { largura: 4 })
    papel(g, linhaReta([[28, -62], [56, -62], [52, -42], [32, -42]]), '#e6c48c', { largura: 2.2 })
  } },
  drone: { desc: 'Drone com quatro hélices', etiquetas: ['voa', 'camera', 'tecnologia', 'praia', 'video'], caixa: [-58, -30, 58, 30], pinta(g) {
    for (const s of [-1, 1]) { risco(g, [[s * 12, 0], [s * 42, -12]], { largura: 5 }); papel(g, oval(s * 42, -18, 15, 4), '#cfd3e8', { semente: s + 4, largura: 1.7 }); papel(g, retangulo(s * 42 - 3, -17, 6, 8), ESCURO, { largura: 1.6 }) }
    papel(g, curva([[-20, 4], [-16, -12], [16, -12], [20, 4], [10, 10], [-10, 10]], true), '#9a62e0', { largura: 2.6 })
    papel(g, oval(0, 11, 8), ESCURO, { largura: 2 }); enche(g, oval(2, 9, 2.6), '#7fd3ee')
    for (const s of [-1, 1]) risco(g, linhaReta([[s * 14, 8], [s * 18, 24], [s * 26, 24]], false), { largura: 2.6 })
  } },
  'guarda-chuva': { desc: 'Guarda-chuva virado pelo vento', etiquetas: ['chuva', 'tempo', 'vento', 'rua'], caixa: [-52, -56, 52, 56], pinta(g) {
    risco(g, linhaReta([[0, -40], [0, 42]], false), { largura: 5 }); risco(g, curva([[0, 40], [4, 51], [14, 46]], false, 2), { largura: 5 })
    papel(g, curva([[-48, -4], [-38, -34], [0, -52], [38, -34], [48, -4], [32, -14], [16, -4], [0, -14], [-16, -4], [-32, -14]], true), '#e2434b', { largura: 2.8 })
    for (const s of [-1, 1]) risco(g, curva([[0, -51], [s * 14, -30], [s * 16, -5]], false, 2), { largura: 1.8 })
  } },
  trofeu: { desc: 'Troféu dourado', etiquetas: ['premio', 'vitoria', 'concurso', 'show'], caixa: [-38, -84, 38, 4], pinta(g) {
    for (const s of [-1, 1]) risco(g, curva([[s * 18, -72], [s * 34, -66], [s * 26, -46], [s * 14, -44]], false, 2), { largura: 5, cor: '#c98a20' })
    papel(g, retangulo(-20, -14, 40, 14), ESCURO, { largura: 2.4 })
    papel(g, retangulo(-5, -36, 10, 24), '#f2ae2e', { largura: 2 })
    papel(g, curva([[-22, -80], [22, -80], [18, -52], [0, -34], [-18, -52]], true), '#f2ae2e', { largura: 2.8 })
    const e = linhaReta(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283 - 1.571, r = i % 2 ? 4 : 9; return [Math.cos(a) * r, -62 + Math.sin(a) * r] }))
    papel(g, e, PAPEL, { largura: 1.4, tremor: 0.2 })
  } },
  carta: { desc: 'Carta de baralho com um olhar', etiquetas: ['jogo', 'truco', 'aposta', 'baralho', 'bar'], caixa: [-32, -46, 32, 46], pinta(g) {
    papel(g, retangulo(-28, -42, 56, 84), PAPEL, { largura: 2.6 })
    papel(g, curva([[0, 18], [-18, -2], [-13, -16], [0, -8], [13, -16], [18, -2]], true), '#e2434b', { largura: 2 })
    for (const s of [-1, 1]) { olho(g, s * 6, -3, 3); escreve(g, '4', s * -19, s * -31, 17, CONTORNO) }
  } },
  melancia: { desc: 'Melancia grande demais', etiquetas: ['fruta', 'feira', 'horta', 'comida', 'roca'], caixa: [-48, -72, 48, 4], pinta(g) {
    papel(g, curva([[-43, -34], [-26, -64], [8, -68], [38, -52], [43, -26], [24, -3], [-18, -2], [-38, -14]], true), '#3f9a4a', { largura: 2.8 })
    for (const x of [-26, -6, 14, 31]) risco(g, curva([[x, -62 + Math.abs(x) * 0.35], [x + 5, -44], [x - 2, -28], [x + 3, -8]], false, 2), { largura: 4.6, cor: '#1f5f38' })
    risco(g, curva([[4, -67], [10, -74], [18, -70]], false, 1.5), { largura: 3.4 })
  } },
  foguete: { desc: 'Invenção em forma de foguete', etiquetas: ['invencao', 'espaco', 'maluco', 'ciencia'], caixa: [-38, -112, 38, 12], pinta(g) {
    papel(g, curva([[-9, -12], [-6, 6], [0, 12], [6, 6], [9, -12]], true, 2), '#ee8a35', { largura: 2, crua: true })
    for (const s of [-1, 1]) papel(g, curva([[s * 16, -44], [s * 34, -20], [s * 32, -6], [s * 14, -16]], true), '#e2434b', { semente: s + 4, largura: 2.4 })
    papel(g, curva([[-18, -14], [-21, -58], [0, -108], [21, -58], [18, -14]], true), PAPEL, { largura: 2.8 })
    papel(g, curva([[-15, -78], [0, -108], [15, -78], [0, -74]], true), '#e2434b', { largura: 2.2 })
    papel(g, oval(0, -54, 10), '#7fd3ee', { largura: 2.4 })
    risco(g, [[-17, -28], [17, -28]], { largura: 2 })
  } },
  meteoro: { desc: 'Meteoro em chamas', etiquetas: ['espaco', 'desastre', 'cai', 'fogo'], caixa: [-46, -92, 46, 34], pinta(g) {
    papel(g, curva([[-30, 4], [-34, -34], [-18, -30], [-14, -70], [2, -44], [16, -88], [22, -40], [34, -48], [30, 4]], true), '#ee8a35', { largura: 2.4, crua: true })
    papel(g, curva([[-18, -4], [-12, -34], [0, -26], [8, -52], [18, -4]], true), '#ffc23c', { largura: 1.6, crua: true })
    papel(g, curva([[-32, 4], [-24, -18], [2, -24], [28, -14], [32, 10], [14, 28], [-16, 26]], true), '#6a5a78', { largura: 2.8 })
    for (const [x, y, r] of [[-10, -2, 7], [12, 8, 5], [-6, 16, 3.6]]) papel(g, oval(x, y, r, r * 0.8), '#4a3f5a', { largura: 1.6 })
  } },
}
