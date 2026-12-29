import 'pixi.js/unsafe-eval' // a política de segurança da página não deixa o PixiJS gerar código
import { Assets, Spritesheet, type Texture } from 'pixi.js'
import folhaDoMapa from '../../../arte/folhas/mapa.json' with { type: 'json' }
import imagemDoMapa from '../../../arte/folhas/mapa.webp'

Assets.setPreferences({ preferWorkers: false })

let folha: Promise<Spritesheet> | undefined

/** Peças de mapa, numa folha só. Carrega uma vez. */
export const pecasDoMapa = () =>
  (folha ??= Assets.load<Texture>(imagemDoMapa).then(async (textura) => {
    const f: Spritesheet = new Spritesheet(textura, folhaDoMapa)
    await f.parse()
    return f
  }))

const imagens = new Map<string, Promise<HTMLImageElement>>()
/** Imagem pronta para desenhar. Serve também para as que chegam pela conexão, embutidas no texto. */
export function abreImagem(url: string) {
  let i = imagens.get(url)
  if (!i) {
    const img = new Image()
    img.src = url
    i = img.decode().then(() => img)
    imagens.set(url, i)
  }
  return i
}
