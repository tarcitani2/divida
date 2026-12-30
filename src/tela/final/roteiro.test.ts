import { expect, test } from 'vitest'
import type { Resultado } from '../../contratos/partida.ts'
import { criaRoteiro } from './roteiro.ts'

const mesa = (...lugares: number[]): Resultado[] => lugares.map((lugar, i) => ({ jogador: `j${i}`, lugar, dinheiro: 0, divida: 0, patrimonio: 0 }))

test('revela do 3º ao 1º, com pegadinha em quem ficou por último', () => {
  const r = criaRoteiro(mesa(1, 2, 3, 4, 5))
  expect(r.passos.map((p) => [p.lugar, p.quem])).toEqual([[3, ['j2']], [2, ['j1']], [1, ['j0']]])
  expect(r.passos.at(-1)!.engano?.quem).toBe('j4')
  for (const [i, p] of r.passos.entries()) {
    expect(p.inicio).toBeGreaterThan(r.passos[i - 1]?.cai ?? 0)
    expect(p.inicio < p.acha && p.acha < p.salto && p.salto < p.cai).toBe(true)
  }
  expect(r.fim).toBe(r.passos.at(-1)!.cai)
  expect(r.fim).toBeLessThan(26)
})
test('com três ou menos não há pegadinha, e com dois começa no 2º', () => {
  expect(criaRoteiro(mesa(1, 2, 3)).passos.at(-1)!.engano).toBeUndefined()
  expect(criaRoteiro(mesa(1, 2)).passos.map((p) => p.lugar)).toEqual([2, 1])
})
test('empatados sobem juntos no mesmo degrau', () => {
  expect(criaRoteiro(mesa(1, 1, 3, 4)).passos.map((p) => p.quem)).toEqual([['j2'], ['j0', 'j1']])
  expect(criaRoteiro(mesa(1, 1)).passos.map((p) => p.quem)).toEqual([['j0', 'j1']])
})
