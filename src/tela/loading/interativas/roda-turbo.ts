import { entre, mistura, quica, treme, type Cena } from '../quadro.ts'

const [CX, CY, RAIO, CHAO, VOLTA] = [200, 196, 100, 306, 2.6]

/** Quanto mais apertam, mais ele corre. No talo, a roda sai do suporte e dá a volta na tela. */
export const rodaTurbo: Cena = {
  id: 'roda-turbo',
  frase: 'corre, rato',
  desenha(p, { t, v, fase, dt, mem, esq, dir, desde }) {
    const { g } = p
    mem.talo = v > 0.68 ? (mem.talo ?? 0) + dt : 0
    if (mem.talo > 1.1 && !mem.solta) mem.solta = t
    const s = mem.solta ? t - mem.solta : -1
    if (s > VOLTA + 0.8) mem.solta = mem.talo = 0
    let [x, y, altura, tomba] = [CX, CY, 1 + Math.sin(fase * 9) * 0.05 * v - treme(desde, 24, 9) * 0.035, v * 0.16]
    if (s >= 0) {
      const [vai, volta] = [entre(s, 0, 1.05), entre(s, 1.35, VOLTA)]
      if (vai < 1) [x, y, altura, tomba] = [mistura(CX, dir + 170, vai * vai), CY + quica(Math.min(1, vai * 3)) * 12, 1 - treme(s - 0.3, 20, 4) * 0.24, 0.3]
      else {
        const salto = Math.sin(entre(s, 2.05, VOLTA) * Math.PI)
        ;[x, y, altura, tomba] = [mistura(esq - 170, CX, volta), mistura(CY + 12, CY, entre(s, 2.3, VOLTA)) - salto * 50, 1 + salto * 0.16, 0.3 * (1 - volta)]
      }
      if (s > VOLTA) altura = 1 - treme(s - VOLTA, 20, 5) * 0.3
    }
    for (const e of [-1, 1])
      p.peca((c) => {
        const w = v * 9 * Math.sin(fase * 7)
        c.moveTo(CX, CY)
        c.quadraticCurveTo(CX + e * 38 + w, 254, CX + e * 66, CHAO)
        c.lineTo(CX + e * 80, CHAO)
        c.quadraticCurveTo(CX + e * 50 + w, 250, CX + e * 8, CY - 6)
        c.closePath()
      })
    g.save()
    g.translate(x, y + RAIO)
    g.transform(1, 0, -tomba, 1, 0, 0)
    g.scale(altura ** -0.9, altura)
    g.translate(-x, -y - RAIO)
    p.roda(x, y, RAIO, fase * 2.6, v * 0.7)
    p.rato(x - 8 + v * 22, y + RAIO - 8, 0, s >= 0 && s < VOLTA ? 'voa' : 'corre', fase * 0.62)
    g.restore()
    if (v > 0.35 && s < 0)
      for (let i = 0; i < 9; i++) {
        const k = (fase * 1.7 + i * 0.37) % 1
        p.risco(3.4 * (1 - k), (q) => { q.moveTo(x - RAIO - 16 - k * 90, 110 + i * 22); q.lineTo(x - RAIO - 16 - k * 90 - (26 + v * 70) * (1 - k), 110 + i * 22) })
      }
    if (v > 0.6 && s < 0) p.fumaca(x - 20, y + RAIO, (fase * 0.8) % 1, 40)
  },
}
