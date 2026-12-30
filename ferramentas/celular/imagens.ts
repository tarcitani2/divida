import { Assets } from 'pixi.js'
// sem fetch: a página avulsa só abre imagem embutida pelo caminho comum
Assets.setPreferences({ preferWorkers: false, preferCreateImageBitmap: false })
