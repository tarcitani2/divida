import { entre, mistura, treme, type Cena } from '../quadro.ts'

const [CX, CY, RAIO, CHAO] = [200, 196, 104, 306]
const giro = (t: number) => (t < 4.2 ? t * t * 0.62 : 10.94 + (t - 4.2) * 7.2 - Math.max(0, t - 6.4) ** 2 * 1.3)

/** A rodinha do "carregando" é uma rodinha de hamster. Ele cansa, a roda não. */
export const roda: Cena = {
  id: 'roda',
  frase: 'aquecendo os motores',
  dura: 8.6,
  desenha(p, { t, dir, esq }) {
    const { g } = p
    const vel = t < 4.2 ? t / 4.2 : t < 6.4 ? 1 : 1 - entre(t, 6.4, 8.6)
    const altura = 1 + Math.sin(t * 26) * 0.028 * vel - treme(t - 4.2, 24, 4) * 0.13 + treme(t - 6.4, 20, 3) * 0.16
    g.save()
    g.translate(CX, CHAO)
    g.transform(1, 0, Math.sin(t * 13) * 0.022 * vel + treme(t - 6.4, 17, 2.4) * 0.13, 1, 0, 0)
    g.scale(altura ** -0.8, altura)
    g.translate(-CX, -CHAO)
    for (const s of [-1, 1])
      p.peca((c) => {
        c.moveTo(CX, CY)
        c.quadraticCurveTo(CX + s * (40 + vel * 7), 254, CX + s * 66, CHAO)
        c.lineTo(CX + s * 80, CHAO)
        c.quadraticCurveTo(CX + s * (52 + vel * 7), 250, CX + s * 8, CY - 6)
        c.closePath()
      })
    p.roda(CX, CY, RAIO, giro(t), 0.32 * vel)
    if (t < 4.2) {
      const cansa = entre(t, 2.6, 4.2)
      p.rato(CX - 4 + Math.sin(t * 2.6) * 7 - cansa * 20, CY + RAIO - 8 - cansa * cansa * 4, 0, t > 3.75 ? 'cansado' : 'corre', t < 3.75 ? t * (0.5 + t * 0.14) : t)
      if (t > 1.8) for (let i = 0; i < 4; i++) { const k = (t * 2 + i / 4) % 1; p.bolha(CX + 26 - k * 64, CY + 20 - Math.sin(k * 3) * 30 - i * 4, 3.6 * (1 - k * 0.6)) }
    } else if (t < 6.4) p.em(CX, CY, () => p.em(0, RAIO - 8, () => p.rato(0, 0, 0, 'voa', t)), giro(4.2) - giro(t))
    g.restore()
    const k = entre(t, 6.4, 7.15)
    if (t >= 6.4 && k < 1) p.em(mistura(CX + 30, dir + 80, k), mistura(CY + 50, 70, k) + k * k * 60, () => p.rato(0, 30, 0, 'voa', t), k * 8)
    // o próximo da fila pensa melhor
    const foge = entre(t, 7.3, 8.3)
    p.rato(mistura(48, esq - 70, foge * foge), CHAO, 2, t < 2.4 ? 'acena' : t < 4.2 ? 'danca' : t < 7.3 ? 'treme' : 'corre', t, t < 7.3 ? 1 : -1, 1.45)
    p.fumaca(CX + 30, CY + 70, entre(t, 6.4, 7.2), 44)
  },
}
