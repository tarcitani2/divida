import { Assets, Container, Graphics, PerspectiveMesh, Sprite, type Texture } from 'pixi.js'
import ilha from '../../../arte/folhas/ilha.json' with { type: 'json' }
import planta from '../../../arte/folhas/planta.webp'
import { pecasDoMapa, pecasDoPalco } from '../nucleo/arte.ts'
import { emenda } from '../nucleo/cenario.ts'
import { abreQuadro } from '../nucleo/quadro.ts'
import { mola } from '../nucleo/mola.ts'
import { calmo } from '../nucleo/ritmo.ts'
import { ENFEITES, PONTE } from './ilha.ts'

/** Segundos de uma volta em torno da ilha. */
const VOLTA = 88
/** Do mapa inclinado para o plano de verdade: na tela, a profundidade encolhe. */
const DEITA = 14.142 / 8.485
const [AX, AZ, AW, AD] = ilha.planta as [number, number, number, number]
const CENTRO = { x: AX + AW / 2, z: AZ + AD / 2 }
const NUVENS = [[-700, -500, 1], [500, -650, 2], [820, 420, 3], [-420, 700, 1], [-1000, 150, 2], [160, 880, 3]] as const

/** De onde o drone olha em cada menu. `desvio` empurra a ilha para o lado, de -1 a 1. */
export interface Enquadramento {
  longe: number
  alto: number
  desvio: number
}

/** O drone que dá a volta na ilha atrás dos menus. Sem personagens. */
export async function abreVoo(raiz: HTMLElement) {
  const [app, pecas, doPalco, chao] = await Promise.all([abreQuadro(raiz, 'A ilha vista do alto, à noite'), pecasDoMapa(), pecasDoPalco(), Assets.load<Texture>(planta)])
  const ceu = new Container()
  const mar = new Graphics()
  const terra = new PerspectiveMesh({ texture: chao, verticesX: 28, verticesY: 28 })
  const coisas = new Container({ sortableChildren: true })
  app.stage.addChild(ceu, mar, terra, coisas)
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(doPalco('ceu-noite'))
    s.scale.x = i % 2 ? -1 : 1
    ceu.addChild(s)
  }
  const lua = new Sprite(doPalco('lua'))
  ceu.addChild(lua)

  const emPe = [
    ...ENFEITES.map((e) => ({ x: e.x, y: 0, z: e.y * DEITA, id: e.variacao ? `${e.peca}-${e.variacao}` : e.peca, vento: e.vento, mar: e.mar })),
    ...PONTE.map((p) => ({ x: p.x, y: 0, z: p.y * DEITA, id: p.peca, vento: false, mar: false })),
    ...NUVENS.map(([x, z, n]) => ({ x: CENTRO.x + x, y: 330, z: CENTRO.z + z, id: `mapa-nuvem-${n}`, vento: false, mar: true })),
  ].map((o) => {
    const s = new Sprite(pecas.textures[o.id])
    coisas.addChild(s)
    return { ...o, s }
  })

  const [longe, alto, desvio] = [mola(1.6, 0.9, 1900), mola(1.6, 0.9, 900), mola(1.6, 0.9, 0)]
  let alvo: Enquadramento = { longe: 1500, alto: 520, desvio: 0 }
  let angulo = 0.6
  app.ticker.add(({ deltaMS }) => {
    const dt = Math.min(0.05, deltaMS / 1000)
    if (!calmo) angulo += (dt / VOLTA) * Math.PI * 2
    const { width: w, height: h } = app.screen
    const [R, H, D] = [longe.vai(alvo.longe, dt), alto.vai(alvo.alto, dt), desvio.vai(alvo.desvio, dt)]
    const olho = { x: CENTRO.x + Math.sin(angulo) * R, y: H + (calmo ? 0 : Math.sin(angulo * 7) * 26), z: CENTRO.z + Math.cos(angulo) * R }
    // eixos da câmera, olhando para o centro da ilha
    const L = Math.hypot(olho.x - CENTRO.x, olho.y, olho.z - CENTRO.z)
    const f = { x: (CENTRO.x - olho.x) / L, y: -olho.y / L, z: (CENTRO.z - olho.z) / L }
    const r = { x: Math.cos(angulo), z: -Math.sin(angulo) }
    const u = { x: -r.z * f.y, y: r.z * f.x - r.x * f.z, z: r.x * f.y }
    const foco = Math.max(h * 1.15, w * 0.72)
    const [cx, cy] = [w / 2 + D * w * 0.5, h * 0.52]
    const projeta = (x: number, y: number, z: number) => {
      const [dx, dy, dz] = [x - olho.x, y - olho.y, z - olho.z]
      const fundo = Math.max(1, dx * f.x + dy * f.y + dz * f.z)
      return { x: cx + (foco * (dx * r.x + dz * r.z)) / fundo, y: cy - (foco * (dx * u.x + dy * u.y + dz * u.z)) / fundo, k: foco / fundo }
    }
    // horizonte: onde o plano do mar encontra o infinito
    const horizonte = cy + foco * (f.y / Math.hypot(f.x, f.z))
    mar.clear().rect(0, horizonte - 1, w, h - horizonte + 2).fill(0x1d4a8c)
    for (let i = 0; i < 6; i++) mar.rect(0, horizonte, w, (h - horizonte) * 0.02 * (i + 1)).fill({ color: 0x4a3f9a, alpha: 0.16 })
    const alturaDoCeu = Math.max(h * 0.9, 400)
    const larguraDoCeu = alturaDoCeu * (400 / 480)
    ceu.children.forEach((s, i) => {
      if (s === lua) return
      const passo = ((i * larguraDoCeu - (angulo / (Math.PI * 2)) * larguraDoCeu * 12) % (larguraDoCeu * 12) + larguraDoCeu * 12) % (larguraDoCeu * 12)
      const { x, escala } = emenda(i % 2, larguraDoCeu)
      s.setSize(larguraDoCeu, alturaDoCeu)
      s.scale.x = Math.abs(s.scale.x) * escala
      s.position.set(passo - larguraDoCeu * 2 + x - (i % 2) * larguraDoCeu, horizonte - alturaDoCeu * 0.64)
    })
    const naLua = ((2.2 - angulo) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI
    lua.position.set(cx + Math.tan(Math.max(-1.4, Math.min(1.4, naLua))) * foco, horizonte - h * 0.16)
    lua.visible = Math.abs(naLua) < 1.4
    lua.scale.set(h / 900)

    const cantos = [[AX, AZ], [AX + AW, AZ], [AX + AW, AZ + AD], [AX, AZ + AD]].map(([x, z]) => projeta(x!, 0, z!))
    terra.setCorners(...(cantos.flatMap((c) => [c.x, c.y]) as [number, number, number, number, number, number, number, number]))
    emPe.forEach(({ s, x, y, z, vento, mar: boia }, i) => {
      const p = projeta(x, y, z)
      s.position.set(p.x, p.y)
      s.scale.set(p.k)
      s.zIndex = p.k
      s.visible = p.x > -120 && p.x < w + 120
      if (vento || boia) s.rotation = Math.sin(performance.now() / 700 + i) * (boia ? 0.05 : 0.03)
    })
  })
  return {
    enquadra: (e: Enquadramento) => void (alvo = e),
    desmonta: () => app.destroy({ removeView: true }, { children: true }),
  }
}
