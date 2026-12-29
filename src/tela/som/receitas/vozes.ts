import { chiado, nota, voz, type Fogao, type Receita } from './base.ts'

type Boca = [number, number]
const [A, E, I, O, U]: [Boca, Boca, Boca, Boca, Boca] = [[750, 1250], [500, 1800], [320, 2300], [480, 900], [340, 720]]
/** Altura da voz de cada um: `timbre` vai de 0 a 1, do grave ao agudo. */
const base = (f: Fogao) => 105 * 2 ** (f.timbre * 1.25)
const fala = (f: Fogao, silabas: [depois: number, de: number, ate: number, dura: number, boca: Boca][], pico = 0.8) => {
  const h = base(f)
  for (const [d, de, ate, dura, boca] of silabas) voz(f, d, h * de, h * ate, dura, pico, boca)
}

/** Voz genérica, sem palavra: vale até cada amigo gravar a sua. Ninguém é imitado. */
export const vozes: Record<string, Receita> = {
  'amigo-riso': (f) => fala(f, [0, 1, 2, 3].map((k) => [k * 0.14, 1.7 - k * 0.12, 1.35 - k * 0.1, 0.08, k % 2 ? E : A])),
  'amigo-susto': (f) => fala(f, [[0, 1.3, 2.3, 0.12, O], [0.13, 2.2, 1.6, 0.18, A]]),
  'amigo-dor': (f) => {
    fala(f, [[0, 2.5, 1.5, 0.32, A], [0.3, 1.5, 1.2, 0.2, I]], 0.9)
  },
  'amigo-ganhou': (f) => fala(f, [[0, 1.3, 1.6, 0.1, E], [0.13, 1.7, 2.4, 0.42, E], [0.58, 2.2, 1.9, 0.16, A]], 0.85),
  'amigo-perdeu': (f) => {
    fala(f, [[0, 1.5, 0.85, 0.7, U]])
    chiado(f, 0.1, 1100, 500, 0.9, 0.6, 0.1)
  },
  'amigo-raiva': (f) => fala(f, [[0, 1.1, 0.9, 0.12, U], [0.15, 1.25, 1, 0.1, O], [0.28, 1, 0.8, 0.26, U]], 0.9),
  'amigo-zoa': (f) => fala(f, [[0, 1.5, 1.5, 0.16, E], [0.2, 1.8, 1.8, 0.16, E], [0.4, 1.35, 1.2, 0.3, E]]),
  'amigo-torce': (f) => fala(f, [0, 1, 2].map((k) => [k * 0.19, 1.3 + k * 0.2, 1.6 + k * 0.2, 0.12, A])),
  'amigo-pensa': (f) => {
    const h = base(f)
    nota(f, 0, h * 1.2, h * 1.05, 0.6, 0.2, 'triangle', 0.06)
    nota(f, 0, h * 2.4, h * 2.1, 0.6, 0.05, 'triangle', 0.06)
  },
  // três sílabas, com a subida de quem anuncia
  'amigo-nome': (f) => fala(f, [[0, 1.2, 1.3, 0.12, A], [0.15, 1.5, 1.6, 0.14, I], [0.33, 1.8, 1.4, 0.34, O]], 0.85),
  murmurio: (f) => {
    for (let k = 0; k < 4; k++) fala(f, [[k * 0.1, 1.15 + Math.random() * 0.5, 1.1 + Math.random() * 0.4, 0.06, [A, E, O, U][Math.floor(Math.random() * 4)]!]], 0.42)
  },
  'rato-megafone': (f) => {
    // "e o vencedor é", só o ritmo, com lata em volta
    ;[0, 0.16, 0.34, 0.5, 0.66, 0.92].forEach((d, k) => voz(f, d, 330 + (k % 3) * 40, k === 5 ? 470 : 310, k === 5 ? 0.4 : 0.1, 0.6, [1100, 1900]))
    chiado(f, 0, 1800, 1500, 4, 1.3, 0.05)
  },
}
