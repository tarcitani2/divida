import { expect, test } from 'vitest'
import { mola } from './mola.ts'

test('chega ao alvo e para, passando do ponto quando o freio é fraco', () => {
  const m = mola(20, 0.3)
  let maior = 0
  let v = 0
  for (let i = 0; i < 240; i++) maior = Math.max(maior, (v = m.vai(1, 1 / 60)))
  expect(maior).toBeGreaterThan(1.1)
  expect(v).toBeCloseTo(1, 2)
})
test('quadro perdido não explode a mola', () => {
  const m = mola(42, 0.7)
  expect(Math.abs(m.vai(1, 0.5))).toBeLessThan(2)
})
