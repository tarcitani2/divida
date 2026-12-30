// Pinta tudo e devolve imagens e medidas. Quem grava os arquivos é ferramentas/arte/pinta-ilha.cjs.
import { pintaChao, pintaPlanta } from './chao.js'
import { espalha } from './enfeites.js'
import { paraTela, trilha, zonaDe } from './forma.js'
import { CARAS, corpo, medidasDoCorpo, pintaCasa, placa, vaoDaPassarela } from './pecas.js'
import { recorta, tela } from './tinta.js'

const ESCALA_DO_CHAO = 2
const ESCALA_DA_FOLHA = 2.8
const ESCALA_DOS_BONECOS = 3.2
const ESCALA_DO_PALCO = 2
const LADO = 2048
const PLACAS = { largada: 'LARGADA', chegada: 'CHEGADA', centrao: 'CENTRÃO', praia: 'PRAIA', morro: 'MORRO', roca: 'ROÇA' }

const abre = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error(src)); i.src = src })

/** Reparte as peças em quantas folhas precisar. */
function empacotaEmPaginas(pecas, nome, escala) {
  const paginas = []
  let lote = {}
  const fecha = () => paginas.push(empacota(lote, `${nome}-${paginas.length}`, escala))
  const lista = Object.entries(pecas).sort((a, b) => b[1].arte.height / b[1].escala - a[1].arte.height / a[1].escala)
  for (const [id, p] of lista) {
    try {
      empacota({ ...lote, [id]: p }, nome, escala)
    } catch {
      fecha()
      lote = {}
    }
    lote[id] = p
  }
  fecha()
  return Object.fromEntries(paginas.map((p, i) => [`${nome}-${i}`, p]))
}

/** Junta as peças numa folha só, no formato de folha do PixiJS. */
function empacota(pecas, nome, escala) {
  const folha = tela(LADO, LADO)
  const g = folha.getContext('2d')
  g.imageSmoothingQuality = 'high'
  const frames = {}
  let [x, y, linha] = [2, 2, 0]
  for (const [id, p] of Object.entries(pecas).sort((a, b) => b[1].arte.height / b[1].escala - a[1].arte.height / a[1].escala)) {
    const k = escala / p.escala
    const [w, h] = [Math.ceil(p.arte.width * k), Math.ceil(p.arte.height * k)]
    if (x + w + 2 > LADO) [x, y, linha] = [2, y + linha + 2, 0]
    if (y + h + 2 > LADO) throw new Error(`A folha encheu em ${id}`)
    g.drawImage(p.arte, x, y, w, h)
    frames[id] = { frame: { x, y, w, h }, anchor: { x: p.ancora[0], y: p.ancora[1] } }
    x += w + 2
    linha = Math.max(linha, h)
  }
  const usada = tela(LADO, y + linha + 2)
  usada.getContext('2d').drawImage(folha, 0, 0)
  return { imagem: usada.toDataURL('image/webp', 0.9), dados: { frames, meta: { image: `${nome}.webp`, scale: String(escala), size: { w: usada.width, h: usada.height } } } }
}

/** Um passo e pouco além da última casa: é onde a turma espera depois de chegar. */
const depoisDoFim = (id, trechos) => {
  const [[a, b], [c, d]] = trechos[id].casas.slice(-2)
  return [c + (c - a) * 1.3, d + (d - b) * 1.3, 0]
}

window.pinta = async (mapa, catalogo, personagens) => {
  await document.fonts.load("20px 'Patrick Hand'", 'ÇÃ?')
  const trechos = trilha(mapa)
  const itens = espalha(trechos)
  const pecas = {}
  const doPalco = {}
  for (const p of catalogo)
    for (const [i, arquivo] of p.arquivos.entries()) {
      const arte = await abre(`../../../arte/${arquivo}`)
      ;(p.id.startsWith('mapa-') ? pecas : doPalco)[p.arquivos.length > 1 ? `${p.id}-${i + 1}` : p.id] = { arte, escala: arte.width / p.tamanho[0], ancora: p.ancora }
    }
  Object.entries(PLACAS).forEach(([id, texto], i) => (pecas[`placa-${id}`] = placa(texto, i + 1)))
  for (const tipo of new Set(mapa.trechos.flatMap((t) => t.casas))) pecas[`casa-${tipo}`] = recorta([-15, -9, 15, 14], (g) => pintaCasa(g, tipo), { fio: 0.5, sombra: 0.5 })
  const ponte = mapa.trechos.filter((t) => trechos[t.id].alta).flatMap((t) =>
    t.casas.map((tipo, i) => {
      const id = `ponte-${i + 1}`
      pecas[id] = vaoDaPassarela(trechos[t.id].casas, i, tipo)
      const [a, b] = trechos[t.id].casas[i]
      const [x, y] = paraTela(a, b)
      return { peca: id, x, y, ordem: b + 0.2 }
    }),
  )
  const lugar = (c) => {
    const [x, y] = paraTela(...c)
    return { x, y, ordem: c[1], alta: c[2] > 3 }
  }
  const chao = pintaChao(trechos, mapa, ESCALA_DO_CHAO)
  const planta = pintaPlanta(trechos, mapa, LADO)
  return {
    chao: chao.partes.map((c) => c.toDataURL('image/webp', 0.86)),
    planta: planta.inteiro.toDataURL('image/webp', 0.84),
    folhas: {
      ...empacotaEmPaginas(doPalco, 'palco', ESCALA_DO_PALCO),
      mapa: empacota(pecas, 'mapa', ESCALA_DA_FOLHA),
      bonecos: empacota(Object.fromEntries(personagens.flatMap(({ id, cor }) => CARAS.map((cara) => [`${id}-${cara}`, corpo(id, cor, cara)]))), 'bonecos', ESCALA_DOS_BONECOS),
    },
    corpos: Object.fromEntries(personagens.map(({ id, cor }) => [id, medidasDoCorpo(id, cor)])),
    ilha: {
      area: chao.area,
      planta: planta.area,
      largada: lugar([...trechos[mapa.largada].linha[0], 0]),
      chegada: lugar(depoisDoFim(mapa.trechos.find((t) => !t.segue.length).id, trechos)),
      trechos: Object.fromEntries(Object.entries(trechos).map(([id, t]) => [id, t.casas.map(lugar)])),
      zonas: Object.fromEntries(Object.entries(trechos).map(([id, t]) => [id, t.casas.map(zonaDe)])),
      itens,
      ponte,
    },
  }
}
