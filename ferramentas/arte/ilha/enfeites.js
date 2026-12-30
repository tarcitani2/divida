// Onde fica cada casa, árvore e barco. Posição sai de semente fixa: o mapa é igual para todos.
import { paraTela, ZONAS } from './forma.js'
import { sorteio } from './tinta.js'

/** Meia largura e altura na tela: servem para nada tapar a trilha nem amontoar. */
const TAMANHO = {
  'mapa-predio': [15, 62], 'mapa-barraco': [15, 46], 'mapa-casa': [16, 43], 'mapa-colina': [21, 27], 'mapa-arvore': [16, 46],
  'mapa-palmeira': [19, 54], 'mapa-guarda-sol': [15, 28], 'mapa-milho': [12, 18], 'mapa-arbusto': [12, 16], 'mapa-flor': [9, 11],
  'mapa-pedra': [8, 9], 'mapa-farol': [18, 94], 'mapa-igreja': [25, 84], 'mapa-caixa-dagua': [19, 68], 'mapa-carrinho': [17, 32],
  'mapa-vaca': [13, 19], placa: [34, 27], 'mapa-barco': [19, 30],
}
const POR_ZONA = {
  centrao: ['mapa-predio', 'mapa-predio', 'mapa-arvore', 'mapa-predio', 'mapa-arbusto', 'mapa-predio', 'mapa-flor'],
  praia: ['mapa-palmeira', 'mapa-guarda-sol', 'mapa-guarda-sol', 'mapa-palmeira', 'mapa-pedra', 'mapa-arbusto'],
  morro: ['mapa-barraco', 'mapa-colina', 'mapa-arvore', 'mapa-barraco', 'mapa-arbusto', 'mapa-barraco', 'mapa-flor'],
  roca: ['mapa-casa', 'mapa-arvore', 'mapa-milho', 'mapa-colina', 'mapa-arbusto', 'mapa-flor', 'mapa-milho', 'mapa-arvore'],
}
const QUANTOS = 40
/** Marcos: peça e lugar desejado; se não couber, vai para o mais perto. */
const MARCOS = [
  ['placa-largada', -49, 24], ['placa-chegada', -30, -8], ['placa-centrao', -30, -31], ['placa-praia', 28, -36], ['placa-morro', 42, 20], ['placa-roca', -6, 33],
  ['mapa-farol', 50, -24], ['mapa-igreja', -10, 20], ['mapa-caixa-dagua', 30, 22], ['mapa-carrinho', 30, -20], ['mapa-vaca', -24, 22], ['mapa-vaca', -42, 14],
]
const BARCOS = [[-62, -12], [-58, 40], [2, 52], [62, 34], [66, -8], [8, -52], [-40, -50]]
const VARIOS = new Set(['mapa-predio', 'mapa-barraco', 'mapa-casa', 'mapa-colina', 'mapa-arvore', 'mapa-palmeira', 'mapa-guarda-sol', 'mapa-milho', 'mapa-arbusto', 'mapa-flor', 'mapa-pedra', 'mapa-barco'])
const VENTO = /arvore|palmeira|milho|flor|arbusto/

export function espalha(trechos) {
  const itens = []
  const trilha = Object.values(trechos).flatMap((t) => [paraTela(...t.linha[0]), ...t.casas.map((c) => paraTela(...c)), ...(t.alta ? t.casas.map(([a, b]) => paraTela(a, b)) : [])])
  const medida = (peca) => TAMANHO[peca.startsWith('placa') ? 'placa' : peca]
  const cabe = (a, b, peca) => {
    const [x, y] = paraTela(a, b)
    const [w, h] = medida(peca)
    // 19 abaixo e 15 acima: o tamanho da ficha com a sombra
    if (trilha.some(([p, q]) => Math.abs(x - p) - w < 18 && y - q > -19 && y - q - h < 15)) return false
    return !itens.some((o) => {
      const [W, H] = medida(o.peca)
      return Math.abs(x - o.x) < w + W + 5 && y - h < o.y + 7 && o.y - H < y + 7
    })
  }
  const poe = (peca, a, b, n, extra) => {
    const [x, y] = paraTela(a, b)
    itens.push({ peca, variacao: VARIOS.has(peca) ? (n % 3) + 1 : 0, x, y, ordem: b, ...(VENTO.test(peca) && { vento: true }), ...extra })
  }
  MARCOS.forEach(([peca, a, b], n) => {
    for (let r = 0; r < 24; r += 0.7)
      for (let t = 0; t < 16; t++) {
        const [u, v] = [a + Math.cos((t / 16) * Math.PI * 2) * r, b + Math.sin((t / 16) * Math.PI * 2) * r]
        if (cabe(u, v, peca)) return poe(peca, u, v, n)
      }
    throw new Error(`Sem lugar para ${peca}`)
  })
  ZONAS.forEach(({ id, centro, raio }, i) => {
    const r = sorteio(50 + i * 7)
    const lista = POR_ZONA[id]
    for (let n = 0, tentativa = 0; n < QUANTOS && tentativa < 14000; tentativa++) {
      const [g, w] = [Math.sqrt(r()) * 0.95, r() * Math.PI * 2]
      const [a, b] = [centro[0] + Math.cos(w) * g * raio[0], centro[1] + Math.sin(w) * g * raio[1]]
      const peca = lista[(n + (tentativa >> 5)) % lista.length]
      const deOutra = ZONAS.some((z, k) => k > i && Math.hypot((a - z.centro[0]) / z.raio[0], (b - z.centro[1]) / z.raio[1]) < 1.04)
      if (deOutra || !cabe(a, b, peca)) continue
      poe(peca, a, b, n++)
    }
  })
  BARCOS.forEach(([a, b], n) => poe('mapa-barco', a, b, n, { mar: true, ...(n % 2 && { espelho: true }) }))
  return itens
}
