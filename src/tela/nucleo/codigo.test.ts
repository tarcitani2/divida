import { expect, test } from 'vitest'
import { criaCodigo, PASSOS } from './codigo.ts'

const digita = (teclas: string) => {
  const c = criaCodigo()
  return teclas.split(' ').map((t) => c.aperta(t))
}
const SETAS = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'
const TODOS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

test.each([
  ['setas', SETAS],
  ['WASD', 'w w s s a d a d b a'],
  ['maiúsculas', 'W W S S A D A D B A'],
  ['setas e letras misturadas', 'ArrowUp w ArrowDown s a ArrowRight ArrowLeft d b a'],
])('%s: cada tecla certa avança um passo', (_, teclas) => {
  expect(digita(teclas)).toEqual(TODOS)
  expect(PASSOS).toBe(10)
})
test('tecla errada volta ao começo, e dá para tentar de novo em seguida', () => {
  expect(digita(`w w s x ${SETAS}`)).toEqual([1, 2, 3, 0, ...TODOS])
})
test('o erro que já é um começo conta como começo', () => {
  // três vezes para cima: as duas últimas valem
  expect(digita('w w w s s')).toEqual([1, 2, 2, 3, 4])
  expect(digita('w w s w w s s')).toEqual([1, 2, 3, 1, 2, 3, 4])
})
test('depois de completo, precisa do código inteiro outra vez', () => {
  expect(digita(`${SETAS} a ${SETAS}`)).toEqual([...TODOS, 0, ...TODOS])
})
