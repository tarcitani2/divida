import { expect, test } from 'vitest'
import { criaRelogio } from './relogio.ts'

/** Avança em quadros e conta quantas vezes desistiu de esperar. */
const roda = (r: ReturnType<typeof criaRelogio>, segundos: number, decidiu: boolean) => {
  let desistencias = 0
  for (let i = 0; i < segundos * 60; i++) desistencias += Number(r.avanca(1 / 60, decidiu).desistiu)
  return desistencias
}

test('com o final decidido, o relógio passa direto pela virada', () => {
  const r = criaRelogio(0, 4, 3)
  expect(roda(r, 5, true)).toBe(0)
  expect(r.t()).toBeCloseTo(5, 1)
})
test('sem o final, segura antes da virada, mas não para sempre', () => {
  const r = criaRelogio(0, 4, 3)
  expect(roda(r, 6, false)).toBe(0)
  expect(r.t()).toBeLessThan(4)
  expect(roda(r, 2, false)).toBe(1)
  expect(r.t()).toBeGreaterThan(4)
})
