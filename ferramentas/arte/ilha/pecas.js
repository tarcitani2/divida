// Peças pintadas por programa: casas da trilha, passarela, placas e bonecos genéricos.
import { ALTURA, curva, paraTela } from './forma.js'
import { CONTORNO, enche, escreve, linhaReta, noite, oval, papel, recorta, retangulo, risco, tom } from './tinta.js'

const MADEIRA = '#e6c48c'
const CASAS = {
  sorte: ['#f2ae2e', '?'],
  aposta: ['#e2434b', '$'],
  mista: ['#9a62e0', '?!'],
  reviravolta: ['#20b39b', '↻'],
  pagamento: ['#4f9a48', 'R$'],
  profissao: ['#3f78b8', 'maleta'],
  minigame: ['#e0609c', 'estrela'],
}

function maleta(g) {
  papel(g, retangulo(-5.5, -3, 11, 7.5), '#fffaf0', { largura: 0, crua: true, tremor: 0.1 })
  risco(g, linhaReta([[-2.4, -3], [-2.4, -5.4], [2.4, -5.4], [2.4, -3]], false), { largura: 1.5, cor: '#fffaf0' })
  risco(g, linhaReta([[-5.5, 0.4], [5.5, 0.4]], false), { largura: 0.9, cor: '#1f4f7c' })
}

const estrela = (g) => papel(g, linhaReta(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 2.9 : 6.8; return [Math.cos(a) * r, Math.sin(a) * r + 0.6] })), '#fffaf0', { largura: 1, crua: true, tremor: 0.1 })

/** Ficha da casa, deitada no chão. */
export function pintaCasa(g, tipo) {
  const [cor, simbolo] = CASAS[tipo]
  enche(g, oval(1, 4.2, 14, 8.6), 'rgba(14,8,44,.5)')
  papel(g, oval(0, 2.6, 12.6, 7.8), tom(cor, -0.42), { tremor: 0.2, crua: true })
  papel(g, oval(0, 0, 12.6, 7.8), cor, { tremor: 0.2, crua: true, semente: 4 })
  g.save()
  g.scale(1, 0.8)
  if (simbolo === 'maleta') maleta(g)
  else if (simbolo === 'estrela') estrela(g)
  else {
    escreve(g, simbolo, 0.6, 1.5, 15, 'rgba(20,10,50,.55)')
    escreve(g, simbolo, 0, 0.5, 15, '#fffaf0')
  }
  g.restore()
}

function palito(g, a, b, grossura, semente) {
  const [t, L] = [Math.atan2(b[1] - a[1], b[0] - a[0]), Math.hypot(b[0] - a[0], b[1] - a[1])]
  const w = grossura / 2
  const ponta = (x, de) => Array.from({ length: 7 }, (_, i) => [x + Math.cos(de + (i / 6) * Math.PI) * w, Math.sin(de + (i / 6) * Math.PI) * w])
  g.save()
  g.translate(...a)
  g.rotate(t)
  papel(g, linhaReta([...ponta(L - w, -Math.PI / 2), ...ponta(w, Math.PI / 2)]), MADEIRA, { semente, largura: 0.9, tremor: 0.12 })
  g.restore()
}

/** Um vão da passarela, com tábuas, pilares e a casa em cima. */
export function vaoDaPassarela(casas, i, tipo) {
  const p = casas[i]
  const antes = casas[i - 1] ?? p
  const depois = casas[i + 1] ?? p
  const d = [depois[0] - antes[0], depois[1] - antes[1]]
  const L = Math.hypot(...d)
  const [ta, tb] = [d[0] / L, d[1] / L]
  const base = paraTela(p[0], p[1])
  // relativo à casa no chão, para a âncora ficar no pé
  const em = (frente, lado, h = 0) => {
    const q = paraTela(p[0] + ta * frente - tb * lado, p[1] + tb * frente + ta * lado, p[2] + h)
    return [q[0] - base[0], q[1] - base[1]]
  }
  return recorta([-34, -p[2] - 24, 34, 14], (g) => {
    if (p[2] > ALTURA * 0.45 && i % 2) for (const lado of [-1, 1]) {
      const q = em(0, lado)
      palito(g, [q[0], q[1] + p[2] + 2], q, 3.4, i)
    }
    for (let k = 0; k < 6; k++) {
      const f = -1.55 + k * 0.62
      palito(g, em(f, -1.35), em(f, 1.35), 6.4, i * 6 + k)
    }
    g.save()
    g.translate(0, -p[2] - 1)
    pintaCasa(g, tipo)
    g.restore()
  }, { fio: 0.5, sombra: 0.8 })
}

export const placa = (texto, semente) => {
  const w = texto.length * 3.3 + 4
  return recorta([-w - 2, -27, w + 2, 2], (g) => {
    palito(g, [0, 0], [0, -16], 2.8, semente)
    papel(g, retangulo(-w, -26, w * 2, 14), '#c69a66', { semente, largura: 1.3, tremor: 0.7 })
    escreve(g, texto, 0, -18.6, 10.5, '#fff0c4')
  }, { escala: 5 })
}

// ——— bonecos genéricos ———
// Cada um tem um enfeite próprio: dá para reconhecer sem depender da cor.
const PRETO = '#33222b'
const enfeites = {
  azul: (g, c) => { papel(g, curva([[-15, -52], [-13, -64], [0, -69], [13, -64], [15, -52]], true, 1), c); papel(g, curva([[6, -55], [24, -54], [23, -49], [6, -50]], true, 1), tom(c, -0.3)) }, // boné
  vermelho: (g) => { for (const x of [-11, -4, 4, 11]) papel(g, oval(x, -63 - (11 - Math.abs(x)) * 0.4, 6), PRETO, { semente: x + 20 }) }, // cachos
  verde: (g) => papel(g, linhaReta([[-13, -58], [-9, -72], [-5, -62], [0, -76], [4, -62], [9, -72], [13, -58]]), '#2f7d3a'), // moicano
  amarelo: (g) => { papel(g, oval(0, -58, 25, 6), '#e6c48c'); papel(g, curva([[-12, -59], [-10, -70], [10, -70], [12, -59]], true, 1), '#e6c48c') }, // chapéu de palha
  roxo: (g) => { papel(g, retangulo(-11, -80, 22, 22), PRETO); papel(g, oval(0, -58, 19, 4), PRETO); papel(g, retangulo(-11, -64, 22, 4), '#d8432f', { largura: 1 }) }, // cartola
  laranja: (g) => { papel(g, oval(0, -72, 8), '#7a4a2a'); papel(g, curva([[-15, -54], [-12, -65], [0, -68], [12, -65], [15, -54], [0, -60]], true, 1), '#7a4a2a') }, // coque
  rosa: (g) => { for (const s of [-1, 1]) papel(g, curva([[0, -64], [s * 14, -73], [s * 15, -57]], true, 1), '#d8432f', { semente: s + 4 }); papel(g, oval(0, -65, 4), '#d8432f') }, // laço
  ciano: (g) => { risco(g, curva([[-17, -46], [-15, -64], [0, -69], [15, -64], [17, -46]], false, 1), { largura: 4 }); for (const s of [-1, 1]) papel(g, oval(s * 17, -44, 5, 7), '#ee8a35') }, // fone
  marrom: (g) => { papel(g, curva([[-15, -53], [-13, -66], [0, -71], [13, -66], [15, -53]], true, 1), '#d8432f'); papel(g, retangulo(-16, -57, 32, 6), '#fbeecb'); papel(g, oval(0, -72, 4), '#fbeecb') }, // gorro
  cinza: (g) => { risco(g, curva([[-2, -61], [-6, -70], [2, -74], [-1, -80]], false, 1), { largura: 1.6 }); risco(g, curva([[2, -61], [5, -68], [10, -72]], false, 1), { largura: 1.6 }) }, // careca, dois fios
  lima: (g) => { papel(g, curva([[-13, -58], [-15, -72], [-6, -66], [0, -77], [6, -66], [15, -72], [13, -58]], true, 0.6), '#f6c232') }, // coroa de papel
  vinho: (g) => { papel(g, curva([[-16, -40], [-17, -60], [0, -69], [17, -60], [16, -40], [12, -55], [0, -60], [-12, -55]], true, 1), '#5a2a1c') }, // franja comprida
}

/** Do tamanho pintado para as 121 unidades de altura do esqueleto. */
export const UNIDADE = 1.45
const OLHO = {
  sorriso: (g, x) => enche(g, oval(x, -47, 2, 2.8), CONTORNO),
  riso: (g, x) => risco(g, curva([[x - 3, -46], [x, -49.5], [x + 3, -46]], false, 0.5), { largura: 1.7 }),
  oh: (g, x) => { enche(g, oval(x, -48, 3.6, 4.4), '#fffaf0'); risco(g, oval(x, -48, 3.6, 4.4), { largura: 1, fechado: true }); enche(g, oval(x, -47.6, 1.3, 1.6), CONTORNO) },
  triste: (g, x, s) => { enche(g, oval(x, -46, 1.9, 2.4), CONTORNO); risco(g, [[x - s * 3.4, -51.5], [x + s * 2.6, -49.6]], { largura: 1.5 }) },
}
const BOCA = {
  sorriso: (g) => risco(g, curva([[-4, -39.5], [1, -37.4], [6, -40]], false, 1), { largura: 1.5 }),
  riso: (g) => { enche(g, curva([[-6, -41.5], [1, -42], [8, -41.5], [5, -35.6], [1, -34.6], [-3, -35.6]], true, 0.6), '#7c1f3e'); risco(g, curva([[-6, -41.5], [1, -42], [8, -41.5], [5, -35.6], [1, -34.6], [-3, -35.6]], true, 0.6), { largura: 1.4, fechado: true }) },
  oh: (g) => { enche(g, oval(1, -38, 3.2, 4), '#7c1f3e'); risco(g, oval(1, -38, 3.2, 4), { largura: 1.4, fechado: true }) },
  triste: (g) => risco(g, curva([[-4, -36.6], [1, -39.4], [6, -36.8]], false, 1), { largura: 1.5 }),
}
export const CARAS = Object.keys(BOCA)
const PELE = '#f6dcc0'

/** Boneco de papel sem braços, em pé, com a âncora entre os pés. Os braços são do esqueleto. */
export const corpo = (id, cor, cara) =>
  recorta([-26, -84, 26, 2], (g) => {
    for (const s of [-1, 1]) papel(g, curva([[s * 2, -12], [s * 8, -12], [s * 8, -2], [s * 11, 0], [s * 2, 0]], true, 1), PRETO, { semente: s + 5 })
    papel(g, curva([[-9, -32], [9, -32], [12, -11], [0, -8], [-12, -11]], true, 1), cor, { semente: 3 })
    papel(g, curva([[-15, -46], [-11, -61], [0, -64], [11, -61], [15, -46], [10, -33], [0, -30], [-10, -33]], true, 1), PELE, { semente: 7, largura: 1.9, crua: true })
    enfeites[id](g, cor)
    for (const s of [-1, 1]) OLHO[cara](g, s * 5.2 + 1, s)
    BOCA[cara](g)
  }, { sombra: 0.5 })
/** O que o esqueleto precisa saber para pôr os braços. Medidas em unidades do esqueleto. */
const MARCAS = { azul: ['bone'], vermelho: [], verde: ['moicano'], amarelo: ['palha'], roxo: ['cartola'], laranja: ['coque'], rosa: ['laco'], ciano: ['fone'], marrom: ['gorro'], cinza: ['fios'], lima: ['coroa'], vinho: [] }
const nuca = (id) => ({ a: 17, b: 19, cachos: id === 'vermelho' ? 9 : 0, fundo: id === 'vermelho' ? 0.24 : 0, marcas: MARCAS[id] })
export const medidasDoCorpo = (id, cor) => ({ nuca: nuca(id), escala: UNIDADE, ombros: [[-8.5 * UNIDADE, -29 * UNIDADE], [8.5 * UNIDADE, -29 * UNIDADE]], manga: noite(tom(cor, -0.12)), pele: PELE, cobre: 1.6, grossura: 9.4, busto: 0.68 })
