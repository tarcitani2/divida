import { chiado, nota, toc, type Receita } from './base.ts'

const MOTIVO = [587, 698, 880, 831, 880]
const linha = (alturas: number[], vao: number, dura: number, tipo: OscillatorType = 'triangle'): Receita => (f) => alturas.forEach((h, i) => nota({ ...f, tom: 1 }, i * vao, h, h, dura, 0.2, tipo, 0.006))

/** Citações curtas do tema: ré, fá, lá, sol sustenido, lá. */
export const vinhetas: Record<string, Receita> = {
  'vinheta-ganhou': (f) => {
    linha([...MOTIVO, 1175], 0.09, 0.28)(f)
    chiado(f, 0.45, 8000, 5000, 0.8, 0.5, 0.1, 'highpass')
  },
  'vinheta-perdeu': (f) => {
    const g = { ...f, tom: 1 }
    ;[587, 698, 659, 554].forEach((h, i) => nota(g, i * 0.17, h, h * (i === 3 ? 0.7 : 0.98), i === 3 ? 0.8 : 0.24, 0.2, 'triangle', 0.01))
    toc(f, 0.95, 120, 0.5)
  },
  // o motivo de cabeça para baixo
  'vinheta-reviravolta': (f) => {
    linha([1175, 988, 784, 831, 784], 0.1, 0.24, 'square')({ ...f })
    nota(f, 0, 200, 900, 0.5, 0.1, 'sine', 0.05)
  },
  'vinheta-profissao': (f) => {
    linha([587, 587, 698, 880, 1175], 0.12, 0.22)(f)
    toc(f, 0.6, 700, 0.5)
    toc(f, 0.72, 500, 0.5)
  },
  'fanfarra-desmonta': (f) => {
    const g = { ...f, tom: 1 }
    ;[587, 587, 880].forEach((h, i) => nota(g, i * 0.14, h, h, 0.24, 0.13, 'sawtooth', 0.01))
    ;[1109, 988, 740, 494].forEach((h, i) => nota(g, 0.42 + i * 0.16, h, h * 0.72, 0.3, 0.12, 'sawtooth', 0.01))
    chiado(f, 1.05, 900, 300, 1, 0.5, 0.3)
  },
}
