import { expect, test } from 'vitest'
import { enquadra } from './enquadra.ts'

test('na tela deitada, a altura manda e o palco encosta em cima', () => {
  const { z, topo } = enquadra(1280, 720, 0.8, 560)
  expect(z).toBeCloseTo(1.2)
  expect(topo).toBe(0)
})
test('em pé, a cena cabe na largura e a sobra se divide entre cima e baixo', () => {
  const { z, topo } = enquadra(390, 844, 0.8, 400)
  expect(400 * z).toBe(390)
  expect(topo).toBeGreaterThan(30)
  expect(topo + 480 * z).toBeLessThan(844 * 0.8)
})
