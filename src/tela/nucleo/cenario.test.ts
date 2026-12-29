import { expect, test } from 'vitest'
import { emenda } from './cenario.ts'

test('cada cópia do fundo invade a vizinha, dos dois lados', () => {
  const beiras = (k: number) => {
    const { x, escala } = emenda(k, 400)
    return [x, x + 400 * escala].sort((a, b) => a - b) as [number, number]
  }
  for (const k of [-2, -1, 0, 1, 2]) expect(beiras(k)[1]).toBeGreaterThan(beiras(k + 1)[0])
})
