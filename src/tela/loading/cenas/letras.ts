import { entre, limita, mistura, quica, suave, treme, type Cena } from '../quadro.ts'

const PALAVRA = [...'CARREGANDO']
const lugar = (i: number) => 52 + i * 33
const [Y, BATE] = [262, 2.35]

/** Posição de cada letra no tempo; a deformação sai da velocidade dela. */
function onde(i: number, t: number, esq: number): [number, number, number] {
  const vindo = 1 - entre(t, BATE - 0.1, BATE)
  const onda = Math.sin(t * 14 - i * 0.9)
  let x = lugar(i) + mistura(esq - 360, 0, suave(entre(t, 0, BATE))) + Math.sin(t * 7 - i * 0.55) * 3.2 * vindo
  let y = Y - Math.max(0, onda) * 7 * vindo
  let giro = onda * 0.09 * vindo
  if (t <= BATE) return [x, y, giro]
  // desmonta, quica e deita
  const trocada = i === 7 ? 8 : i === 8 ? 7 : i
  const inicio = BATE + (9 - i) * 0.05
  const d = entre(t, inicio, inicio + 0.85)
  const lado = i % 2 ? 1 : -1
  const deitada = lugar(i) + lado * (8 + ((i * 5) % 17))
  x = mistura(lugar(i), deitada, d)
  giro = lado * (1.15 + ((i * 0.37) % 0.5) + (i % 3 ? 0 : Math.PI * 2)) * Math.min(1, d * 1.3)
  y = Y - Math.abs(Math.sin(Math.min(1, d * 1.05) * Math.PI * 2.5)) * (1 - d) ** 1.6 * (150 + ((i * 13) % 50)) + Math.min(1, d * 3) * 4
  // remontam, com duas trocadas
  if (t > 3.7) {
    const q = suave(entre(t, 3.7 + i * 0.09, 4.35 + i * 0.09))
    x = mistura(deitada, lugar(trocada), q)
    giro = mistura(giro, 0, q)
    y = mistura(y, Y, q) - Math.sin(q * Math.PI) * 92
  }
  if (t > 5.6 && t < 7.2) y -= Math.max(0, Math.sin((t - 5.6) * 9 - i * 0.7)) * 13
  const conserto = suave(entre(t, 7.3, 7.85))
  if (conserto && trocada !== i) {
    x = mistura(lugar(trocada), lugar(i), conserto)
    y = Y - Math.sin(conserto * Math.PI) * (i === 7 ? 104 : 40)
    giro = Math.sin(conserto * Math.PI) * (i === 7 ? -0.6 : 0.5)
  }
  if (i === 9) {
    const o = entre(t, 8.25, 8.6)
    x += 16 * o
    giro += 1.5 * o * o
    y += 30 * o * o
  }
  return [x, y, giro]
}
const pouso = (i: number, t: number) => -treme(t - BATE - (9 - i) * 0.05 - 0.34, 26, 7) * 0.4 - treme(t - 4.35 - i * 0.09, 26, 6) * 0.42 - (i === 7 || i === 8 ? treme(t - 7.85, 24, 5) * 0.45 : 0)

/** O fortão empurra a palavra, atropela a colega, tudo desmonta e eles remontam errado. */
export const letras: Cena = {
  id: 'letras',
  frase: 'carregando a palavra',
  dura: 9.6,
  desenha(p, { t, esq }) {
    const chega = mistura(esq - 360, 0, suave(entre(t, 0, BATE)))
    if (t < BATE) p.rato(lugar(0) + chega - 66 + Math.sin(t * 7) * 3, Y, 0, 'empurra', t)
    const x1 = t < 1.6 ? 362 : t < BATE ? mistura(362, 356, entre(t, 1.6, BATE)) : t < 3.7 ? mistura(367, 384, entre(t, BATE, 2.9)) : mistura(380, 48, suave(entre(t, 3.7, 5.2)))
    p.rato(x1, t < 3.7 ? Y : Y + 52 + 16 * entre(t, 3.7, 5.2), 1, t < 1.6 ? 'acena' : t < BATE ? 'treme' : t < 3.7 ? 'amassa' : t < 5.2 ? 'corre' : t < 8.4 ? 'danca' : 'treme', t, t < 5.2 ? -1 : 1, t < 3.7 ? 1.55 : 1.25)
    PALAVRA.forEach((c, i) => {
      const [x, y, giro] = onde(i, t, esq)
      const [x2, y2] = onde(i, t - 0.03, esq)
      const [vx, vy] = [(x - x2) / 0.03, (y - y2) / 0.03]
      const sy = limita(1 + Math.abs(vy) * 0.0009 - Math.abs(vx) * 0.0003 + pouso(i, t), 0.4, 1.7)
      p.borracha(x, y, sy, () => p.letra(c, 50, { vao: 0.22 }), giro - limita(vx * 0.0006, -0.35, 0.35))
    })
    if (t >= BATE && t < 3.7) p.rato(mistura(lugar(0) - 66, 62, entre(t, BATE, 2.7)), Y - Math.sin(entre(t, BATE, 2.75) * Math.PI) * 46, 0, t < 2.75 ? 'voa' : t < 3.4 ? 'cai' : 'tonto', t)
    if (t >= 3.7) {
      p.rato(t < 5.2 ? mistura(62, 352, suave(entre(t, 3.7, 5.2))) : 352, Y + 68, 0, t < 5.2 ? 'corre' : t < 8.55 ? 'danca' : 'amassa', t, t < 5.2 ? 1 : -1, 1.25)
      const s = entre(t, 3.7, 5.3)
      const x = t < 5.3 ? 200 + Math.sin(s * 9) * 92 * (1 - s * 0.4) : t < 6.6 ? mistura(200 + Math.sin(9) * 55, 196, entre(t, 5.3, 5.5)) : mistura(196, 272, entre(t, 6.6, 7))
      p.rato(x, Y + 68, 2, t < 5.3 ? 'corre' : t < 6.1 ? 'danca' : t < 6.6 ? 'treme' : t < 7 ? 'corre' : t < 7.9 ? 'ergue' : 'acena', t, t < 5.3 && Math.cos(s * 9) <= 0 ? -1 : 1, 1.25)
    }
    p.fumaca(356, Y - 6, quica(entre(t, BATE, BATE + 0.6)), 46)
    p.fumaca(350, Y + 62, entre(t, 8.55, 9.1), 30)
  },
}
