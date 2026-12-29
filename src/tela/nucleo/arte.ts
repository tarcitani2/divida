import 'pixi.js/unsafe-eval' // a política de segurança da página não deixa o PixiJS gerar código
import { Assets, Spritesheet, type SpritesheetData, type Texture } from 'pixi.js'
import folhaDoMapa from '../../../arte/folhas/mapa.json' with { type: 'json' }
import imagemDoMapa from '../../../arte/folhas/mapa.webp'
import folhaDoPalco0 from '../../../arte/folhas/palco-0.json' with { type: 'json' }
import imagemDoPalco0 from '../../../arte/folhas/palco-0.webp'
import folhaDoPalco1 from '../../../arte/folhas/palco-1.json' with { type: 'json' }
import imagemDoPalco1 from '../../../arte/folhas/palco-1.webp'

Assets.setPreferences({ preferWorkers: false })

const umaVez = <T>(faz: () => Promise<T>) => {
  let feito: Promise<T> | undefined
  return () => (feito ??= faz())
}
const abreFolha = async (imagem: string, dados: SpritesheetData) => {
  const f: Spritesheet = new Spritesheet(await Assets.load<Texture>(imagem), dados)
  await f.parse()
  return f
}

/** Peças de mapa, numa folha só. */
export const pecasDoMapa = umaVez(() => abreFolha(imagemDoMapa, folhaDoMapa))
/** Cenários, móveis e objetos do palco. Devolve como pegar cada peça pelo id do catálogo. */
export const pecasDoPalco = umaVez(async () => {
  const folhas = await Promise.all([abreFolha(imagemDoPalco0, folhaDoPalco0), abreFolha(imagemDoPalco1, folhaDoPalco1)])
  const texturas: Record<string, Texture> = Object.assign({}, ...folhas.map((f) => f.textures))
  return (id: string) => {
    // peça com várias versões, citada sem número, usa a primeira
    const t = texturas[id] ?? texturas[`${id}-1`]
    if (!t) throw new Error(`Peça "${id}" não está na folha do palco`)
    return t
  }
})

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
