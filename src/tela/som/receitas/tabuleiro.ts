import { chiado, nota, toc, type Receita } from './base.ts'

export const tabuleiro: Record<string, Receita> = {
  'passo-amigo': (f) => {
    toc(f, 0, [210, 240, 195, 225][f.n % 4]!, 0.4)
    chiado(f, 0.01, 1800, 900, 0.8, 0.05, 0.12)
  },
  'roleta-pino': (f) => toc(f, 0, 900 + f.peso * 500, 0.28),
  'roleta-para': (f) => {
    toc(f, 0, 520, 0.6)
    nota(f, 0.02, 784, 784, 0.3, 0.2, 'triangle')
    nota(f, 0.1, 1175, 1175, 0.4, 0.2, 'triangle')
  },
  'dinheiro-pouco': (f) => [1568, 2093].forEach((h, i) => nota(f, i * 0.07, h, h, 0.22, 0.2, 'triangle', 0.002)),
  'dinheiro-muito': (f) => {
    for (let i = 0; i < 9; i++) nota(f, i * 0.055, [1319, 1568, 2093, 2637][i % 4]!, [1319, 1568, 2093, 2637][i % 4]!, 0.2, 0.17, 'triangle', 0.002)
    chiado(f, 0, 7000, 5000, 1, 0.5, 0.1, 'highpass')
  },
  'dinheiro-perde': (f) => {
    ;[622, 554, 466].forEach((h, i) => nota(f, i * 0.12, h, h * 0.97, 0.2, 0.22, 'triangle'))
    toc(f, 0.4, 160, 0.5)
  },
  'vinheta-vez': (f) => [587, 880].forEach((h, i) => nota(f, i * 0.11, h, h, 0.3, 0.22, 'triangle')),
  'vinheta-passou': (f) => [880, 1175, 1397].forEach((h, i) => nota(f, i * 0.06, h, h, 0.18, 0.16, 'triangle')),
  fanfarra: (f) => {
    ;[[0, 587], [0.13, 587], [0.26, 880], [0.4, 1109], [0.4, 880], [0.62, 1175]].forEach(([t, h]) => {
      nota(f, t!, h!, h!, 0.32, 0.12, 'sawtooth', 0.01)
      nota(f, t!, h! / 2, h! / 2, 0.32, 0.14, 'triangle', 0.01)
    })
    chiado(f, 0.62, 9000, 5000, 0.7, 0.7, 0.16, 'highpass')
  },
}
