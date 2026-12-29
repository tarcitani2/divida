import { expect, test } from 'vitest'
import { criaTentativas } from './tentativas.ts'

test('cinco erros seguidos bloqueiam a origem por um minuto; as outras não', () => {
  const t = criaTentativas()
  for (let i = 0; i < 4; i++) t.errou('a', 1000)
  expect(t.bloqueada('a', 1000)).toBe(false)
  t.errou('a', 1000)
  expect(t.bloqueada('a', 60_999)).toBe(true)
  expect(t.bloqueada('b', 1000)).toBe(false)
  expect(t.bloqueada('a', 61_000)).toBe(false)
})
test('acertar zera a conta', () => {
  const t = criaTentativas()
  for (let i = 0; i < 4; i++) t.errou('a', 0)
  t.acertou('a')
  t.errou('a', 0)
  expect(t.bloqueada('a', 0)).toBe(false)
})
