import { Application, Assets, Container, Sprite, type Texture } from 'pixi.js'
import { TEMPOS } from '../../contratos/tempos.ts'
import type { Visao } from '../../contratos/partida.ts'
import { pecasDoMapa } from '../nucleo/arte.ts'
import { anima, calmo } from '../nucleo/ritmo.ts'
import { vestuario } from '../personagens/elenco.ts'
import { criaCamera } from './camera.ts'
import { AREA, arruma, CHAO, ENFEITES, PONTE, type Lugar } from './ilha.ts'
import { criaPeao } from './peao.ts'

const NUVENS = [[-780, -420, 1], [40, -470, 2], [620, -120, 3], [-560, 260, 2], [330, 420, 1]] as const

/** A ilha desenhada, com a turma em cima. Só mostra: quem manda é o roteiro da partida. */
export async function abreCena(raiz: HTMLElement, turma: string[]) {
  const [pecas, textura, chao] = await Promise.all([pecasDoMapa(), vestuario(turma), Promise.all(CHAO.map((c) => Assets.load<Texture>(c)))])
  const app = new Application()
  await app.init({ background: '#1d4a8c', antialias: true, resolution: Math.min(2, devicePixelRatio), autoDensity: true, resizeTo: raiz })
  app.canvas.setAttribute('role', 'img')
  app.canvas.ariaLabel = 'Mapa da ilha com a trilha e a turma'
  raiz.append(app.canvas)

  const mundo = new Container()
  const pecasSoltas = new Container({ sortableChildren: true })
  const ceu = new Container()
  app.stage.addChild(mundo)
  chao.forEach((textura, i) => {
    const s = new Sprite(textura)
    s.setSize(AREA.w / 2 + 0.4, AREA.h / 2 + 0.4)
    s.position.set(AREA.x + ((i % 2) * AREA.w) / 2, AREA.y + ((i >> 1) * AREA.h) / 2)
    mundo.addChild(s)
  })
  mundo.addChild(pecasSoltas, ceu)

  const coloca = (peca: string, { x, y, ordem }: Lugar, onde = pecasSoltas) => {
    const s = new Sprite(pecas.textures[peca])
    s.position.set(x, y)
    s.zIndex = ordem
    onde.addChild(s)
    return s
  }
  const vivos = ENFEITES.flatMap((e, i) => {
    const s = coloca(e.variacao ? `${e.peca}-${e.variacao}` : e.peca, e)
    if (e.espelho) s.scale.x *= -1
    return e.vento || e.mar ? [{ s, e, fase: i }] : []
  })
  for (const p of PONTE) coloca(p.peca, p)
  const nuvens = NUVENS.map(([x, y, n]) => coloca(`mapa-nuvem-${n}`, { x, y, ordem: 0 }, ceu))

  const camera = criaCamera(mundo)
  const peoes = new Map<string, ReturnType<typeof criaPeao>>()
  let t = 0
  app.ticker.add(({ deltaMS }) => {
    const s = Math.min(0.1, deltaMS / 1000)
    camera.atualiza(app.screen.width, app.screen.height, s)
    for (const p of peoes.values()) p.vive(calmo ? 1 : s)
    if (calmo) return
    t += s
    for (const { s: peca, e, fase } of vivos) {
      peca.rotation = e.mar ? Math.sin(t * 1.6 + fase) * 0.06 : Math.sin(t * 1.5 + fase) * 0.035
      if (e.mar) peca.position.set(e.x + Math.sin(t * 0.5 + fase) * 8, e.y + Math.sin(t * 1.6 + fase) * 1.4)
    }
    nuvens.forEach((n, i) => {
      n.x += s * (3 + i)
      if (n.x > AREA.x + AREA.w + 60) n.x = AREA.x - 60
    })
  })

  const segue = (id: string, andando: boolean) => {
    const { x, y } = peoes.get(id)!.raiz
    camera.segue(x, y, andando)
  }
  return {
    mostraTudo: camera.mostraTudo,
    /** Põe todo mundo no lugar certo e olha para quem está na vez. */
    arruma(p: Visao) {
      for (const [id, lugar] of arruma(p.jogadores, p.vez)) {
        let peao = peoes.get(id)
        if (!peao) {
          peao = criaPeao(pecas, textura, id, peoes.size * 1.3)
          peoes.set(id, peao)
          pecasSoltas.addChild(peao.raiz)
        }
        peao.poe(lugar)
        peao.falta(null)
        peao.vez(id === p.vez && p.etapa !== 'fim')
      }
      segue(p.vez, false)
    },
    async anda(id: string, lugares: Lugar[]) {
      const peao = peoes.get(id)!
      peao.vez(false)
      let de: Lugar = { x: peao.raiz.x, y: peao.raiz.y - 3, ordem: peao.raiz.zIndex }
      for (const [i, ate] of lugares.entries()) {
        const inicio = de
        peao.falta(lugares.length - i)
        await anima(TEMPOS.passo, (k) => {
          peao.poe({ x: inicio.x + (ate.x - inicio.x) * k, y: inicio.y + (ate.y - inicio.y) * k, ordem: Math.max(inicio.ordem, ate.ordem) + 0.6 })
          peao.pula(Math.sin(k * Math.PI), ate.x < inicio.x - 1 ? -1 : 1)
          segue(id, true)
        })
        peao.pousa()
        de = ate
      }
      peao.pula(0, 1)
      peao.falta(null)
    },
    reage: (id: string, valor: number) => peoes.get(id)?.reage(valor),
    desmonta: () => app.destroy({ removeView: true }, { children: true }),
  }
}
