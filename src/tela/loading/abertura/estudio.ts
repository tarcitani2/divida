import { CLARO, entre, FUNDO, mistura, suave, treme, type Cena } from '../quadro.ts'

const NOME = [...'TARCITANI']
const lugar = (i: number) => 200 + (i - 4) * 37
const [Y, APAGADA] = [176, '#3a3258']
const [RX, RY, RAIO] = [334, 262, 44]
/** Quando o fortão bate, e quando a primeira letra cai. */
const [BATE, QUEDA] = [4.75, 5.5]
const EMPACADA = 4

/** "Uma obra Tarcitani Studios": letreiro sem luz, uma rata vira a usina, uma letra não acende e alguém resolve na marreta. */
export const estudio: Cena = {
  id: 'estudio',
  frase: '',
  dura: 9.6,
  desenha(p, { t, esq, dir }) {
    const { g } = p
    const forca = t < 1.3 ? 0 : t < 4.2 ? entre(t, 1.3, 3.9) : 1
    const bateu = t > BATE
    const clarao = bateu ? Math.exp(-(t - BATE) * 3) : 0
    const desce = mistura(-150, 0, entre(t, 0.1, 1)) + treme(t - 1, 13, 3.4) * 12
    // luz falhando pisca no máximo duas vezes por segundo
    const piscando = (i: number) => (t * 1.7 + i * 0.37) % 1 < 0.6
    const acesa = (i: number) => (i === EMPACADA ? bateu : forca > (i + 0.6) / 9.4 && (forca === 1 || forca > (i + 2) / 9.4 || piscando(i)))
    for (const x of [lugar(1), lugar(7)]) p.risco(2, (q) => { q.moveTo(x, -500); q.lineTo(x, Y + desce - 46) }, APAGADA)
    if (t > 1) p.risco(2.4, (q) => { q.moveTo(RX + 30, RY - 20); q.bezierCurveTo(RX + 74, RY - 90, lugar(8) + 44, Y + desce + 22, lugar(8) + 16, Y + desce - 10) }, forca ? p.cor : APAGADA)

    const cai = entre(t, QUEDA - 0.35, QUEDA)
    const volta = suave(entre(t, 6.7, 7.4))
    NOME.forEach((c, i) => {
      let y = Y + desce + Math.sin(t * 2.1 + i * 0.8) * 1.6
      let giro = Math.sin(t * 1.7 + i) * 0.025
      let altura = i === EMPACADA ? 1 + treme(t - BATE, 30, 5) * 0.4 : 1
      if (bateu && i !== EMPACADA) y += treme(t - BATE - Math.abs(i - EMPACADA) * 0.03, 24, 5) * 9
      if (i === 0 && t > BATE + 0.2) {
        if (t < QUEDA - 0.35) giro = 0.5 * Math.sin(entre(t, BATE + 0.2, QUEDA - 0.35) * 4.6)
        else {
          giro = mistura(0.4, 0, cai)
          y = t > QUEDA ? 276 - treme(t - QUEDA, 22, 5) * 10 : mistura(Y, 276, cai * cai)
          if (t > QUEDA) altura = 1 - treme(t - QUEDA, 26, 6) * 0.4
          // o palhaço segura a letra no lugar
          if (volta) [y, giro] = [mistura(276, Y + 26 + Math.sin(t * 9) * 2.4, volta), -0.13 + Math.sin(t * 9) * 0.05]
        }
      }
      const luz = acesa(i)
      p.borracha(lugar(i), y, altura, () => p.letra(c, 50, { cor: luz ? CLARO : APAGADA, brilho: luz ? 14 + clarao * 26 : 0 }), giro)
    })
    ;[...'STUDIOS'].forEach((c, i) => {
      const k = entre(t, BATE + 0.1 + i * 0.06, BATE + 0.4 + i * 0.06)
      if (k) p.borracha(200 + (i - 3) * 24, Y + 44 + (1 - k) * 20, k === 1 ? 1 + treme(t - BATE - 0.4 - i * 0.06, 24, 6) * 0.5 : 1, () => p.letra(c, 29))
    })
    const obra = entre(t, 1.5, 2.1)
    if (obra) {
      g.globalAlpha = obra
      p.em(200, Y - 62 + desce, () => p.letra('uma obra', 25), -0.03 + Math.sin(t * 1.5) * 0.02)
      g.globalAlpha = 1
    }
    // a usina: roda e corredora
    if (t > 0.5) {
      p.borracha(RX, 310, 1 + Math.sin(t * 28) * 0.03 * forca, () => {
        g.translate(-RX, -310)
        p.risco(5, (q) => { q.moveTo(RX, RY); q.lineTo(RX - 28, 310); q.moveTo(RX, RY); q.lineTo(RX + 28, 310) })
        p.risco(13, (q) => q.arc(RX, RY, RAIO, 0, 7), FUNDO)
        p.risco(6, (q) => q.arc(RX, RY, RAIO, 0, 7))
        const giro = t < 1.3 ? 0 : (t - 1.3) ** 1.6 * 3.2
        for (let i = 0; i < 8; i++) {
          const b = giro + (i * Math.PI) / 4
          p.risco(3, (q) => { q.moveTo(RX + Math.cos(b) * (RAIO - 4), RY + Math.sin(b) * (RAIO - 4)); q.lineTo(RX + Math.cos(b) * (RAIO + 4), RY + Math.sin(b) * (RAIO + 4)) }, FUNDO)
        }
      })
      p.rato(t < 1.3 ? mistura(dir + 60, RX, suave(entre(t, 0.4, 1.2))) : RX, RY + RAIO - 4, 1, t < 4.5 ? 'corre' : t < 6.3 ? 'cansado' : 'danca', t < 4.5 ? t * (0.7 + forca * 0.5) : t, t < 1.3 ? -1 : 1, 0.86)
    }
    // o palhaço rege, depois segura a letra
    p.rato(t < 1.1 ? mistura(esq - 60, 92, suave(entre(t, 0.2, 1.1))) : volta ? mistura(92, lugar(0) + 6, volta) : 92, 310, 2, t < 1.1 ? 'corre' : t < 3.9 ? 'ergue' : t < BATE ? 'treme' : t < QUEDA + 0.2 ? 'acena' : 'ergue', t, 1, 1.1)
    // o fortão resolve
    if (t > 3.4) {
      const pulo = t > 4.3 && t < BATE + 0.35 ? Math.sin(entre(t, 4.3, BATE + 0.35) * Math.PI) * 84 : 0
      const x = t < 4.3 ? mistura(esq - 80, lugar(EMPACADA) - 34, suave(entre(t, 3.6, 4.3))) : mistura(lugar(EMPACADA) - 34, 160, suave(entre(t, BATE + 0.35, QUEDA - 0.45)))
      p.rato(x, 310 - pulo, 0, pulo ? 'persegue' : t < 4.3 ? 'corre' : t < QUEDA ? 'acena' : t < QUEDA + 0.8 ? 'treme' : 'danca', t, 1, 1.2, { marreta: t < BATE + 0.35 })
    }
    p.fumaca(lugar(EMPACADA), Y - 20, entre(t, BATE, BATE + 0.6), 40)
    p.fumaca(lugar(0), 300, entre(t, QUEDA, QUEDA + 0.6), 44)
  },
}
