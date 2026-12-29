import { chiado, voz, type Receita } from './base.ts'

/** Várias bocas quase juntas viram multidão. */
const coro = (quantas: number, boca: (i: number, depois: number, f: Parameters<Receita>[0]) => void): Receita => (f) => {
  for (let i = 0; i < quantas; i++) boca(i, Math.random() * 0.12, f)
}
export const plateia: Record<string, Receita> = {
  'plateia-riso': coro(5, (i, d, f) => {
    for (let k = 0; k < 4; k++) voz(f, d + k * 0.15, 210 + i * 45 - k * 12, 170 + i * 40, 0.09, 0.16, [800, 1300])
  }),
  'plateia-ooh': coro(5, (i, d, f) => voz(f, d, 180 + i * 38, 240 + i * 45, 0.7, 0.14, [420, 800])),
  'plateia-palmas': (f) => {
    for (let i = 0; i < 46; i++) chiado(f, Math.random() * 1.5, 1300 + Math.random() * 1200, 1100, 1.2, 0.03, 0.22)
  },
  'plateia-vaia': coro(5, (i, d, f) => voz(f, d, 230 + i * 30, 150 + i * 22, 0.9, 0.14, [380, 700])),
}
