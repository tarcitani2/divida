import 'pixi.js/unsafe-eval' // a política de segurança da página não deixa o PixiJS gerar código
import { Assets, Spritesheet, type Texture } from 'pixi.js'
import folhaDoMapa from '../../../arte/folhas/mapa.json' with { type: 'json' }
import imagemDoMapa from '../../../arte/folhas/mapa.webp'

Assets.setPreferences({ preferWorkers: false })

let folha: Promise<Spritesheet> | undefined

/** Peças de mapa e bonecos, numa folha só. Carrega uma vez. */
export const pecasDoMapa = () =>
  (folha ??= Assets.load<Texture>(imagemDoMapa).then(async (textura) => {
    const f: Spritesheet = new Spritesheet(textura, folhaDoMapa)
    await f.parse()
    return f
  }))

const imagens = new Map<string, Promise<HTMLImageElement>>()
const abre = (url: string) => {
  let i = imagens.get(url)
  if (!i) {
    i = new Promise((ok, erro) => {
      const img = new Image()
      img.onload = () => ok(img)
      img.onerror = () => erro(new Error(`Não carregou ${url}`))
      img.src = url
    })
    imagens.set(url, i)
  }
  return i
}

/** Retrato de busto para o HUD, recortado da mesma folha. */
export function retrato(personagem: string): HTMLCanvasElement {
  const { frame } = folhaDoMapa.frames[`boneco-${personagem}` as keyof typeof folhaDoMapa.frames]
  const altura = Math.round(frame.h * 0.62)
  const c = document.createElement('canvas')
  c.width = frame.w
  c.height = altura
  void abre(imagemDoMapa).then((img) => c.getContext('2d')!.drawImage(img, frame.x, frame.y, frame.w, altura, 0, 0, frame.w, altura))
  return c
}
