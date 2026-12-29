import { Container, Graphics, MeshPlane, Sprite, type Texture } from 'pixi.js'
import type { Cara } from '../../contratos/turma.ts'
import { mola } from '../nucleo/mola.ts'
import { desenhaBraco } from './braco.ts'
import { corpoDe } from './elenco.ts'
import { poses, type NomeDaPose } from './poses/index.ts'

/** Altura de uma pessoa, em unidades. */
export const ALTURA = 121
const [COLUNAS, LINHAS] = [4, 10]
const [QUADRIL, PESCOCO] = [0.38, 0.7]
/** Rosto não estica nem achata mais que isto, para a pessoa continuar reconhecível. */
const LIMITE = 0.08
/** Objetos da profissão são pintados do tamanho da mão, com folga para ler de longe. */
const NA_MAO = 0.92

/** Quanto a coluna já entortou nesta altura: pernas firmes, tronco dobra, cabeça segue reta. */
const entorta = (h: number) => {
  if (h <= QUADRIL) return 0
  const k = Math.min(1, (h - QUADRIL) / (PESCOCO - QUADRIL))
  return k * k + Math.max(0, h - PESCOCO) * (2 / (PESCOCO - QUADRIL))
}

/** Uma pessoa: corpo em malha, dois braços e molas. A pose diz o alvo; o resto acontece sozinho. */
export function criaBoneco(id: string, textura: (id: string, cara: Cara) => Texture, inicial: NomeDaPose = 'parado') {
  const corpo = corpoDe(id)
  const raiz = new Container()
  const atras = new Graphics()
  const frente = new Graphics()
  const malha = new MeshPlane({ texture: textura(id, 'sorriso'), verticesX: COLUNAS, verticesY: LINHAS })
  const objeto = new Sprite({ visible: false, scale: NA_MAO })
  raiz.addChild(atras, malha, objeto, frente)

  let pose: NomeDaPose = inicial
  let fase = 0
  let caraFixa: Cara | undefined
  let sentado = false
  let mao = { x: 0, y: 0 }
  const primeira = poses[pose](0)
  const braco = [0, 1].map((i) => ({ bra: mola(18, 0.42, primeira.bra[i]), cot: mola(20, 0.4, primeira.cot[i]) }))
  const tomba = mola(14, 0.4)
  const pulo = mola(26, 0.55)
  const altura = mola(17, 0.24, 1)
  const curva = mola(10, 0.42)

  const deforma = (sy: number, dobra: number, passo: number | undefined) => {
    const { texture, geometry } = malha
    const { x: ax, y: ay } = texture.defaultAnchor ?? { x: 0.5, y: 1 }
    const { positions } = geometry
    const sx = sy ** -0.52
    for (let l = 0, i = 0; l < LINHAS; l++)
      for (let c = 0; c < COLUNAS; c++) {
        const x = ((c / (COLUNAS - 1)) * texture.width - ax * texture.width) * corpo.escala
        let y = ((l / (LINHAS - 1)) * texture.height - ay * texture.height) * corpo.escala
        const h = -y / ALTURA
        // passada: um pé de cada vez sai do chão
        if (passo !== undefined && h < 0.2) y -= Math.max(0, Math.sin(passo) * (c < COLUNAS / 2 ? 1 : -1)) * 6
        // sentado: as pernas somem atrás do que ele ocupa
        if (sentado) y = Math.min(y, -QUADRIL * ALTURA)
        positions[i++] = x * sx + dobra * entorta(h)
        positions[i++] = y * sy
      }
    geometry.getBuffer('aPosition').update()
  }

  return {
    raiz,
    get pose() {
      return pose
    },
    faz(nova: NomeDaPose, cara?: Cara) {
      if (nova !== pose) fase = 0
      pose = nova
      caraFixa = cara
    },
    senta: (sim: boolean) => void (sentado = sim),
    /** O que a pessoa carrega; nulo esvazia a mão. */
    segura(t: Texture | null) {
      objeto.visible = !!t
      if (!t) return
      objeto.texture = t
      objeto.anchor.copyFrom(t.defaultAnchor ?? { x: 0.5, y: 0.5 })
    },
    /** Onde está a mão da frente, na medida do boneco. */
    mao: () => mao,
    /** Tranco: amassa e treme. Positivo achata. */
    pancada: (forca: number) => altura.empurra(-forca),
    atualiza(segundos: number) {
      fase += segundos
      const alvo = poses[pose](fase)
      const t = textura(id, caraFixa ?? alvo.cara ?? 'sorriso')
      if (malha.texture !== t) malha.texture = t
      const respira = Math.sin(fase * 2.6) * 0.008
      const sy = Math.max(1 - LIMITE, Math.min(1 + LIMITE, altura.vai(1 + respira, segundos)))
      const dobra = curva.vai(alvo.curva ?? 0, segundos)
      deforma(sy, dobra, alvo.passo)
      raiz.rotation = alvo.deitado ? 1.5 : tomba.vai(alvo.tomba ?? 0, segundos) * 0.7
      raiz.pivot.y = pulo.vai(sentado ? 0 : (alvo.pulo ?? 0), segundos)
      atras.clear()
      frente.clear()
      // os ombros acompanham o tronco
      const ombro = dobra * entorta(-corpo.ombros[0][1] / ALTURA)
      for (const g of [atras, frente]) g.position.set(ombro, corpo.ombros[0][1] * (sy - 1))
      const angulos = braco.map((b, i) => [b.bra.vai(alvo.bra[i]!, segundos), b.cot.vai(alvo.cot[i]!, segundos)] as const)
      const desenha = (g: Graphics, i: 0 | 1, borda: boolean) => desenhaBraco(g, corpo, i, ...angulos[i]!, alvo.mao?.[i] ?? 'punho', borda)
      desenha(atras, 0, true)
      const [x, y] = desenha(atras, 1, true)
      mao = { x: x + ombro, y }
      // pendura na mão e não vira de cabeça para baixo com o braço. Mão no alto passa por trás, para não tapar o rosto
      const noAlto = mao.y < -62
      if ((raiz.getChildIndex(objeto) === 0) !== noAlto) raiz.setChildIndex(objeto, noAlto ? 0 : 2)
      objeto.position.set(mao.x + (noAlto ? 16 : 5), Math.min(mao.y, -20) - (noAlto ? 8 : 2))
      objeto.rotation = Math.sin(fase * 2.2) * 0.07 - raiz.rotation * 0.6
      desenha(alvo.frente ? frente : atras, 1, false)
      desenha(frente, 0, false)
    },
  }
}
