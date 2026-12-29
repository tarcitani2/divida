import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { TEMPOS } from '../contratos/tempos.ts'
import { criaPlateia } from './plateia.ts'

const recebidos: any[] = []
let p: ReturnType<typeof criaPlateia>
const ultimo = () => recebidos.at(-1)
beforeEach(() => {
  vi.useFakeTimers()
  recebidos.length = 0
  p = criaPlateia((a) => recebidos.push(a))
})
afterEach(() => void vi.useRealTimers())

test('conta só na janela de 4 segundos e o final sai do placar', () => {
  p.marca(3000)
  p.grita('ana', 'ana', 'zoar')
  expect(recebidos).toEqual([])
  vi.advanceTimersByTime(3000)
  p.grita('ana', 'verde', 'zoar')
  p.grita('bia', 'roxo', 'ajudar')
  p.grita('ana', 'verde', 'zoar')
  vi.advanceTimersByTime(TEMPOS.plateia)
  expect(ultimo()).toMatchObject({ zoeira: 2, ajuda: 1, final: 'zoado' })
  p.grita('ana', 'verde', 'ajudar')
  expect(ultimo()).toMatchObject({ final: 'zoado' })
})
test('empate ou silêncio é neutro', () => {
  p.marca(0)
  vi.advanceTimersByTime(TEMPOS.plateia + 1)
  expect(ultimo()).toMatchObject({ final: 'neutro', pulou: false })
})
test('cada pessoa vale até 12 toques por segundo', () => {
  p.marca(0)
  vi.advanceTimersByTime(1)
  for (let i = 0; i < 40; i++) p.grita('ana', 'verde', 'zoar')
  for (let i = 0; i < 3; i++) p.grita('bia', 'roxo', 'ajudar')
  vi.advanceTimersByTime(TEMPOS.plateia)
  expect(ultimo()).toMatchObject({ zoeira: 12, ajuda: 3 })
})
test('manda a contagem no máximo 10 vezes por segundo', () => {
  p.marca(0)
  vi.advanceTimersByTime(1)
  for (let t = 0; t < 1000; t += 10) {
    p.grita(`p${t % 70}`, 'verde', 'zoar')
    vi.advanceTimersByTime(10)
  }
  expect(recebidos.length).toBeLessThanOrEqual(11)
  expect(recebidos.length).toBeGreaterThan(5)
})
test('pular encerra na hora, uma vez só', () => {
  p.marca(5000)
  p.encerra()
  expect(recebidos).toHaveLength(1)
  expect(ultimo()).toMatchObject({ final: 'neutro', pulou: true })
  vi.advanceTimersByTime(60_000)
  p.encerra()
  expect(recebidos).toHaveLength(1)
})
