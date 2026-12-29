// Peças pintadas por programa. Cada uma vira um arquivo em arte/biblioteca/ e uma linha no catálogo.
import { recorta } from '../ilha/tinta.js'
import { jogos } from './jogos.js'
import { oficio } from './oficio.js'

const PECAS = { ...oficio, ...jogos }

window.pinta = async () => {
  await document.fonts.load("20px 'Patrick Hand'", 'ÇÃ?')
  return Object.entries(PECAS).map(([id, { desc, etiquetas, caixa, pinta, grupo = 'objeto' }]) => {
    const { arte, escala, ancora } = recorta(caixa, pinta, { escala: 3, fio: 2, sombra: 1.1 })
    return {
      linha: { id, grupo, desc, etiquetas, arquivos: [`biblioteca/${grupo}/${id}.webp`], tamanho: [Math.round(arte.width / escala), Math.round(arte.height / escala)], ancora: ancora.map((v) => Math.round(v * 1000) / 1000), pintada: true },
      imagem: arte.toDataURL('image/webp', 0.9),
    }
  })
}
