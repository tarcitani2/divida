import { chiado, guincho, nota, toc, voz, type Receita } from './base.ts'

/** Grave curto e o material por cima. */
const pancada = (grave: number, material: Receita): Receita => (f) => {
  nota(f, 0, grave * 1.7, grave * 0.6, 0.22, 0.7 + f.peso * 0.4, 'sine', 0.002)
  material(f)
}
export const palco: Record<string, Receita> = {
  'pancada-papel': pancada(90, (f) => {
    chiado(f, 0, 2600, 900, 0.7, 0.14, 0.7)
    chiado(f, 0.09, 4200, 2500, 1, 0.12, 0.2)
  }),
  'pancada-madeira': pancada(110, (f) => [0, 0.05].forEach((d) => toc(f, d, 300, 0.8))),
  'pancada-lata': pancada(80, (f) => {
    for (const h of [412, 633, 987, 1530]) nota(f, 0, h, h * 0.97, 0.5, 0.12, 'square', 0.001)
    chiado(f, 0, 5200, 2600, 0.8, 0.3, 0.5)
    nota(f, 0.22, 1240, 1180, 0.35, 0.1, 'triangle')
  }),
  'pancada-mole': pancada(70, (f) => chiado(f, 0, 700, 220, 0.9, 0.2, 0.6, 'lowpass')),
  'elastico-estica': (f) => nota(f, 0, 180, 620, 0.35, 0.25, 'triangle', 0.03),
  'elastico-volta': (f) => [0, 0.09, 0.17].forEach((d, i) => nota(f, d, 480 - i * 90, 170, 0.12, 0.3 - i * 0.07, 'triangle')),
  'voo-sobe': (f) => nota(f, 0, 380, 1900, 0.65, 0.16, 'sine', 0.05),
  'voo-cai': (f) => nota(f, 0, 1900, 260, 0.75, 0.18, 'sine', 0.05),
  'corda-puxa': (f) => [0, 0.16, 0.31].forEach((d) => chiado(f, d, 700, 1300, 5, 0.12, 0.25)),
  'corda-range': (f) => nota(f, 0, 190, 235, 0.4, 0.08, 'sawtooth', 0.08),
  'cortina-abre': (f) => {
    chiado(f, 0, 500, 2400, 0.8, 0.8, 0.35, 'bandpass', 0.12)
    for (let i = 0; i < 7; i++) toc(f, 0.06 + i * 0.09, 1300, 0.07)
  },
  'cortina-fecha': (f) => {
    chiado(f, 0, 2400, 450, 0.8, 0.6, 0.35, 'bandpass', 0.08)
    nota(f, 0.55, 120, 60, 0.2, 0.5)
  },
  'papel-vira': (f) => chiado(f, 0, 1800, 5200, 0.9, 0.18, 0.3, 'bandpass', 0.03),
  'papel-rasga': (f) => [0, 0.05, 0.1, 0.16].forEach((d) => chiado(f, d, 3000, 5200, 1.2, 0.05, 0.35)),
  carimbo: (f) => {
    nota(f, 0, 170, 70, 0.12, 1, 'sine', 0.002)
    chiado(f, 0, 1500, 1500, 0.7, 0.05, 0.8)
  },
  'fumaca-pof': (f) => {
    chiado(f, 0, 1200, 260, 0.6, 0.4, 0.5, 'lowpass')
    nota(f, 0, 160, 60, 0.15, 0.5)
  },
  martelada: (f) => {
    toc(f, 0, 700, 0.7)
    nota(f, 0, 1900, 1850, 0.2, 0.08, 'square', 0.001)
  },
  confete: (f) => {
    nota(f, 0, 500, 1300, 0.08, 0.5, 'triangle')
    chiado(f, 0.02, 6500, 3500, 0.8, 0.6, 0.18, 'highpass')
  },
  tomate: (f) => {
    chiado(f, 0, 900, 260, 1.4, 0.16, 0.7)
    nota(f, 0, 260, 80, 0.1, 0.5)
  },
  grilo: (f) => [0, 0.09, 0.18, 0.55, 0.64, 0.73].forEach((d) => nota(f, d, 4200, 4350, 0.05, 0.1, 'sine')),
  zoar: (f) => voz(f, 0, 330 + (f.n % 5) * 25, 210, 0.16, 0.5, [900, 1400]),
  ajudar: (f) => nota(f, 0, [523, 587, 659, 784, 880][f.n % 5]!, [523, 587, 659, 784, 880][f.n % 5]!, 0.16, 0.25, 'triangle'),
  'luz-acende': (f) => {
    toc(f, 0, 190, 1.1)
    nota(f, 0.05, 880, 1175, 0.25, 0.1, 'sine', 0.02)
  },
  'luz-apaga': (f) => {
    toc(f, 0, 150, 1.1)
    nota(f, 0.02, 660, 260, 0.28, 0.12, 'sine', 0.01)
  },
  prato: (f) => chiado(f, 0, 8000, 4500, 0.5, 1.1, 0.4, 'highpass'),
  'rufo-tum': (f) => {
    for (let i = 0; i < 16; i++) chiado(f, i * 0.045, 1900, 1700, 1, 0.05, 0.1 + i * 0.012)
    nota(f, 0.76, 130, 55, 0.35, 0.9, 'sine', 0.002)
  },
  apito: (f) => [0, 0.03].forEach((d) => nota(f, d, 2350, 2290, 0.3, 0.12, 'square', 0.01)),
  rolha: (f) => nota(f, 0, 320, 1100, 0.07, 0.7, 'sine', 0.002),
  tecla: (f) => toc(f, 0, 420 + f.peso * 240, 0.4),
  parafuso: (f) => [0, 0.08, 0.15, 0.2, 0.24].forEach((d) => nota(f, d, 2600, 2550, 0.06, 0.12, 'triangle', 0.001)),
  'passo-rato': (f) => toc(f, 0, 640 + (f.n % 3) * 70, 0.14),
  'rato-feliz': (f) => [0, 0.11].forEach((d) => guincho(f, d, 1500, 0.09, 0.14)),
  'rato-bravo': (f) => [0, 0.07, 0.14].forEach((d) => guincho(f, d, 1100, 0.06, 0.16, 0.8)),
  'rato-tonto': (f) => guincho(f, 0, 1700, 0.5, 0.12, 0.45),
  'rato-resmungo': (f) => [0, 0.12, 0.2].forEach((d, i) => guincho(f, d, 700 + i * 60, 0.08, 0.1, 0.9)),
}
