import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { criaEmbalo } from './embalo.ts'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

test('soma os toques de todos, avisa no máximo 10 vezes por segundo e nunca passa de 1', () => {
  const avisos: number[] = []
  const e = criaEmbalo((v) => avisos.push(v))
  for (let t = 0; t < 1000; t += 20) {
    e.soma(3, 1)
    vi.advanceTimersByTime(20)
  }
  expect(avisos.length).toBeLessThanOrEqual(10)
  expect(Math.max(...avisos)).toBeLessThanOrEqual(1)
  expect(avisos.at(-1)).toBeGreaterThan(0.8)
})
test('mesa cheia ganha menos por toque, e parado o embalo cai pela metade por segundo', () => {
  const de = (pessoas: number) => {
    const avisos: number[] = []
    const e = criaEmbalo((v) => avisos.push(v))
    e.soma(1, pessoas)
    vi.advanceTimersByTime(100)
    return { e, avisos }
  }
  expect(de(12).avisos[0]).toBeLessThan(de(1).avisos[0]!)
  const { e, avisos } = de(1)
  vi.advanceTimersByTime(1000)
  e.soma(1, 10_000)
  vi.advanceTimersByTime(100)
  expect(avisos[1]).toBeCloseTo(avisos[0]! / 2, 1)
})
