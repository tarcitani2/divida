import type { Cara } from '../../contratos/turma.ts'
import { abreImagem } from '../nucleo/arte.ts'
import { recorteDe } from './elenco.ts'

/** Todo retrato é quadrado, com o busto encostado embaixo. */
const LADO = 240

/** Busto para o HUD e os menus. `cara` troca a expressão sem trocar o elemento. */
export function criaRetrato(id: string, cara: Cara = 'sorriso') {
  const raiz = document.createElement('canvas')
  raiz.className = 'retrato'
  let atual: Cara | undefined
  const mostra = (qual: Cara) => {
    if (qual === atual) return
    atual = qual
    const { url, frame, busto } = recorteDe(id, qual)
    void abreImagem(url).then((img) => {
      if (qual !== atual) return
      const altura = Math.round(frame.h * busto)
      Object.assign(raiz, { width: LADO, height: LADO })
      const g = raiz.getContext('2d')!
      g.imageSmoothingQuality = 'high'
      const k = LADO / Math.max(altura, frame.w * 0.8)
      g.drawImage(img, frame.x, frame.y, frame.w, altura, (LADO - frame.w * k) / 2, LADO - altura * k, frame.w * k, altura * k)
    })
  }
  mostra(cara)
  return { raiz, mostra }
}
