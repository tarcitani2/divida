import './arte.ts' // liga o PixiJS sem gerar código
import { Application } from 'pixi.js'

/** O quadro em que mapa e palco são pintados: um só por tela. */
export async function abreQuadro(raiz: HTMLElement, rotulo: string) {
  const app = new Application()
  await app.init({ background: '#1d4a8c', antialias: true, resolution: Math.min(2, devicePixelRatio), autoDensity: true, resizeTo: raiz })
  app.canvas.setAttribute('role', 'img')
  app.canvas.ariaLabel = rotulo
  raiz.append(app.canvas)
  return app
}
