// Peças pintadas por programa. Cada uma vira um arquivo em arte/biblioteca/ e uma linha no catálogo.
import { recorta, tela } from '../ilha/tinta.js'
import { casa } from './casa.js'
import { fundos } from './fundos.js'
import { jogos } from './jogos.js'
import { oficio } from './oficio.js'
import { rua } from './rua.js'

const PECAS = { ...oficio, ...jogos, ...casa, ...rua }

/** Fundo não tem recorte nem sombra: enche o palco inteiro. */
function fundo(pinta) {
  const arte = tela(800, 960)
  const g = arte.getContext('2d')
  g.scale(2, 2)
  g.lineCap = g.lineJoin = 'round'
  pinta(g)
  return { arte, escala: 2, ancora: [0, 0] }
}

window.pinta = async () => {
  await document.fonts.load("20px 'Patrick Hand'", 'ÇÃ?')
  return Object.entries({ ...PECAS, ...fundos }).map(([id, { desc, etiquetas, caixa, pinta, grupo = caixa ? 'objeto' : 'cenario' }]) => {
    const { arte, escala, ancora } = caixa ? recorta(caixa, pinta, { escala: 3, fio: 2, sombra: 1.1 }) : fundo(pinta)
    return {
      linha: { id, grupo, desc, etiquetas, arquivos: [`biblioteca/${grupo}/${id}.webp`], tamanho: [Math.round(arte.width / escala), Math.round(arte.height / escala)], ancora: ancora.map((v) => Math.round(v * 1000) / 1000), pintada: true },
      imagem: arte.toDataURL('image/webp', 0.9),
    }
  })
}
