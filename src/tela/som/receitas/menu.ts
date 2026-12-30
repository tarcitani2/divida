import { chiado, guincho, nota, toc, type Receita } from './base.ts'

export const menu: Record<string, Receita> = {
  'menu-passa': (f) => {
    toc(f, 0, [620, 700, 560, 660][f.n % 4]!, 0.6)
    if (f.n % 4 === 1) guincho(f, 0.03, 1750, 0.06, 0.1)
  },
  // dentada no item, e duas notas do tema
  'menu-escolhe': (f) => {
    chiado(f, 0.02, 900, 2600, 1.2, 0.05, 0.6)
    toc(f, 0.05, 240, 0.6)
    nota(f, 0.07, 587, 587, 0.22, 0.2, 'triangle')
    nota(f, 0.15, 880, 880, 0.34, 0.2, 'triangle')
  },
  'menu-volta': (f) => {
    chiado(f, 0, 2400, 500, 0.9, 0.16, 0.28)
    nota(f, 0.12, 587, 440, 0.24, 0.16, 'triangle')
  },
  // cada passo certo do código secreto, um degrau acima
  'codigo-nota': (f) => {
    const altura = 440 * 2 ** (Math.round(f.peso * 10) / 6)
    toc(f, 0, 900, 0.4)
    nota({ ...f, tom: 1 }, 0.01, altura, altura, 0.3, 0.22, 'triangle')
  },
  // buzina de bicicleta murcha
  'menu-erro': (f) => {
    nota(f, 0, 330, 300, 0.12, 0.16, 'sawtooth', 0.01)
    nota(f, 0.15, 290, 150, 0.32, 0.18, 'sawtooth', 0.01)
  },
}
