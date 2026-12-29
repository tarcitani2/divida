// O objeto de cada profissão. A âncora é onde a mão segura.
import { curva } from './traco.js'
import { CONTORNO, enche, escreve, linhaReta, oval, papel, retangulo, risco } from '../ilha/tinta.js'

const PAPEL = '#fffaf0'
const olho = (g, x, y, r = 2.6) => { enche(g, oval(x, y, r), PAPEL); risco(g, oval(x, y, r), { largura: 1, fechado: true }); enche(g, oval(x + 0.6, y, r * 0.45), CONTORNO) }

export const oficio = {
  capacete: { desc: 'Capacete de moto com viseira', etiquetas: ['moto', 'rua', 'profissao', 'motoboy', 'seguranca'], caixa: [-23, -22, 23, 20], pinta(g) {
    papel(g, curva([[-20, 12], [-21, -6], [-8, -20], [10, -18], [20, -4], [18, 6], [4, 8], [2, 16], [-14, 17]], true), '#e2434b', { largura: 2.2 })
    papel(g, curva([[2, -8], [19, -6], [19, 4], [4, 5]], true, 0.6), '#7fd3ee', { semente: 4, largura: 1.8 })
    risco(g, curva([[-18, -4], [-8, -13], [2, -16]], false), { largura: 2.4, cor: '#ffe68a' })
  } },
  celular: { desc: 'Celular no pau de selfie', etiquetas: ['telefone', 'foto', 'selfie', 'profissao', 'influencer', 'internet'], caixa: [-15, -50, 15, 14], pinta(g) {
    papel(g, retangulo(-2, -16, 4, 28), '#8d8fd0', { largura: 1.6 })
    papel(g, retangulo(-12, -48, 24, 34), '#33222b', { semente: 3, largura: 2 })
    enche(g, retangulo(-9, -44, 18, 25), '#7fd3ee')
    papel(g, curva([[0, -26], [-7, -34], [-4, -39], [0, -36], [4, -39], [7, -34]], true, 0.5), '#ef5a6a', { largura: 1.3, crua: true })
  } },
  apostila: { desc: 'Pilha de apostilas com marcadores', etiquetas: ['livro', 'estudo', 'prova', 'profissao', 'concurseiro', 'escola'], caixa: [-24, -34, 26, 14], pinta(g) {
    ;[['#3f78b8', 0], ['#f2ae2e', -11], ['#4f9a48', -22]].forEach(([cor, y], i) => {
      papel(g, retangulo(-20 + i * 2, y, 38, 10), cor, { semente: i + 2, largura: 1.9 })
      enche(g, retangulo(-15 + i * 2, y + 3, 32, 4), PAPEL)
    })
    papel(g, retangulo(8, -30, 4, 9), '#ef5a6a', { largura: 1.1 })
    papel(g, retangulo(17, -8, 7, 4), '#ef5a6a', { largura: 1.1 })
  } },
  pastel: { desc: 'Pastel de feira gigante com guardanapo', etiquetas: ['comida', 'feira', 'fritura', 'profissao', 'pasteleiro', 'lanche'], caixa: [-27, -20, 27, 16], pinta(g) {
    papel(g, curva([[-24, 10], [-20, -6], [0, -17], [20, -6], [24, 10], [0, 12]], true), '#e9a93c', { largura: 2.2 })
    for (let i = 0; i < 9; i++) risco(g, [[-20 + i * 5, 6.5], [-20 + i * 5, 10.5]], { largura: 1.3 })
    for (const [x, y] of [[-9, -5], [3, -9], [11, -1]]) papel(g, oval(x, y, 2.4, 1.8), '#f6d27a', { largura: 0.8 })
    papel(g, linhaReta([[-8, 13], [-11, 1], [0, 5], [10, 0], [8, 13]]), PAPEL, { semente: 6, largura: 1.6 })
  } },
  chave: { desc: 'Chave grande com chaveiro de casinha', etiquetas: ['casa', 'porta', 'imovel', 'profissao', 'corretor'], caixa: [-24, -16, 30, 30], pinta(g) {
    papel(g, retangulo(-2, -4, 27, 6), '#f2ae2e', { largura: 1.9 })
    for (const x of [14, 20]) papel(g, retangulo(x, 1, 4, 7), '#f2ae2e', { semente: x, largura: 1.6 })
    papel(g, oval(-10, -1, 11), '#f2ae2e', { largura: 2.1 })
    papel(g, oval(-10, -1, 4.6), '#5a3fb0', { largura: 1.6 })
    risco(g, curva([[-10, 7], [-13, 11], [-10, 14]], false, 0.5), { largura: 1.6 })
    papel(g, retangulo(-17, 18, 14, 10), PAPEL, { largura: 1.6 })
    papel(g, linhaReta([[-20, 19], [-10, 11], [0, 19]]), '#e2434b', { largura: 1.7 })
  } },
  vinil: { desc: 'Disco de vinil', etiquetas: ['musica', 'festa', 'som', 'profissao', 'dj', 'baile'], caixa: [-23, -23, 23, 23], pinta(g) {
    papel(g, oval(0, 0, 21), '#33222b', { largura: 2.2 })
    for (const r of [17, 13.5]) risco(g, oval(0, 0, r), { largura: 0.8, cor: '#7a6a9a', fechado: true })
    papel(g, oval(0, 0, 8), '#ef5a6a', { largura: 1.6 })
    enche(g, oval(0, 0, 1.8), CONTORNO)
  } },
  megafone: { desc: 'Megafone', etiquetas: ['grito', 'palestra', 'aviso', 'profissao', 'coach', 'voz'], caixa: [-20, -20, 30, 18], pinta(g) {
    papel(g, retangulo(-4, 2, 7, 13), '#33222b', { largura: 1.8 })
    papel(g, linhaReta([[-13, -5], [18, -16], [18, 13], [-13, 4]]), '#ee8a35', { largura: 2.2 })
    papel(g, oval(19, -1.5, 5, 15.5), '#ffe68a', { largura: 2 })
    papel(g, retangulo(-18, -5, 7, 9), '#33222b', { semente: 3, largura: 1.8 })
  } },
  carimbo: { desc: 'Carimbo de madeira', etiquetas: ['papel', 'burocracia', 'cartorio', 'profissao', 'documento'], caixa: [-20, -30, 20, 18], pinta(g) {
    papel(g, curva([[-5, 4], [-4, -10], [-9, -20], [0, -28], [9, -20], [4, -10], [5, 4]], true), '#c98a4e', { largura: 2.1 })
    papel(g, retangulo(-16, 2, 32, 9), '#c98a4e', { semente: 4, largura: 2 })
    papel(g, retangulo(-14, 11, 28, 5), '#e2434b', { semente: 5, largura: 1.6 })
  } },
  teclado: { desc: 'Teclado de computador com o fio solto', etiquetas: ['computador', 'tecnico', 'informatica', 'profissao', 'internet'], caixa: [-32, -26, 32, 14], pinta(g) {
    risco(g, curva([[20, -9], [26, -20], [16, -22], [22, -25]], false, 0.4), { largura: 2.2 })
    papel(g, linhaReta([[-26, -9], [26, -9], [30, 11], [-30, 11]]), '#cfd3e8', { largura: 2.1 })
    for (let l = 0; l < 3; l++) for (let c = 0; c < 8; c++) if (l < 2 || c < 2 || c > 5) papel(g, retangulo(-23 - l + c * (5.9 + l * 0.2), -6 + l * 5.4, 4, 3.6), l === 1 && c === 7 ? '#e2434b' : PAPEL, { largura: 0.8, tremor: 0.15 })
    papel(g, retangulo(-12, 4.8, 22, 3.6), PAPEL, { largura: 0.8, tremor: 0.15 })
  } },
  'cartola-coelho': { desc: 'Cartola de mágico com coelho desconfiado', etiquetas: ['magica', 'festa', 'coelho', 'profissao', 'magico', 'circo'], caixa: [-23, -44, 23, 16], pinta(g) {
    for (const s of [-1, 1]) { papel(g, oval(s * 5, -31, 3.6, 11), PAPEL, { semente: s + 3, largura: 1.7 }); enche(g, oval(s * 5, -30, 1.4, 7), '#f3a6b8') }
    papel(g, oval(0, -14, 11, 10), PAPEL, { largura: 1.9 })
    olho(g, -4, -16); olho(g, 4, -16)
    enche(g, oval(0, -11.5, 1.6, 1.1), '#ef5a6a')
    papel(g, linhaReta([[-14, -8], [14, -8], [12, 13], [-12, 13]]), '#33222b', { semente: 5, largura: 2 })
    papel(g, retangulo(-13.6, -4, 27, 5), '#e2434b', { largura: 1.3 })
    papel(g, oval(0, -8, 20, 4), '#33222b', { largura: 2 })
  } },
  boia: { desc: 'Boia de salva-vidas', etiquetas: ['mar', 'praia', 'salva', 'profissao', 'agua', 'piscina'], caixa: [-24, -24, 24, 24], pinta(g) {
    papel(g, oval(0, 0, 21), PAPEL, { largura: 2.2 })
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.78
      const p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]
      papel(g, linhaReta([p(20.4, -0.34), p(21, 0), p(20.4, 0.34), p(10, 0.4), p(10, -0.4)]), '#e2434b', { semente: i + 2, largura: 1.5 })
    }
    papel(g, oval(0, 0, 9.4), '#2a5fa8', { largura: 2 })
  } },
  galinha: { desc: 'Galinha com cara de poucos amigos', etiquetas: ['bicho', 'fazenda', 'roca', 'profissao', 'ovo', 'animal'], caixa: [-26, -32, 26, 20], pinta(g) {
    for (const x of [-4, 5]) risco(g, linhaReta([[x, 9], [x, 17], [x + 5, 18]], false), { largura: 2.2, cor: '#ee8a35' })
    papel(g, curva([[-23, -12], [-14, -7], [0, -6], [4, -22], [12, -25], [18, -17], [16, 0], [6, 12], [-10, 11], [-19, 2]], true), PAPEL, { largura: 2.2 })
    papel(g, curva([[6, -23], [6, -30], [10, -26], [13, -31], [16, -25], [18, -28], [18, -21]], true, 0.5), '#e2434b', { largura: 1.6 })
    papel(g, linhaReta([[17, -19], [25, -16], [17, -13]]), '#f2ae2e', { largura: 1.6 })
    papel(g, curva([[-12, -3], [2, -3], [-1, 6], [-10, 6]], true), '#e6dcf5', { semente: 6, largura: 1.6 })
    olho(g, 12, -18, 2.4)
    risco(g, [[8.5, -22.5], [14.5, -20]], { largura: 1.6 })
  } },
}
