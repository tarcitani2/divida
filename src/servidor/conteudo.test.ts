import { join } from 'node:path'
import { expect, test } from 'vitest'
import { leConteudo, preparaInternas } from './conteudo.ts'

const RAIZ = join(import.meta.dirname, '../..')
const c = leConteudo(RAIZ)

test('são 40 situações gerais ou mais, todas com pelo menos três textos', () => {
  const gerais = c.situacoes.filter((s) => !s.profissoes.length)
  expect(gerais.length).toBeGreaterThanOrEqual(40)
  expect(gerais.filter((s) => s.versoes.length < 3).map((s) => s.id)).toEqual([])
})
test('toda profissão tem o seu azar, e só prejuízo', () => {
  for (const p of c.profissoes) {
    const dela = c.situacoes.filter((s) => s.profissoes.includes(p.id))
    expect(dela.length, p.id).toBeGreaterThan(0)
    for (const s of dela) if (s.tipo === 'sorte') expect(s.versoes.every((v) => v.dinheiro < 0), s.id).toBe(true)
  }
})
test('a casa de Sorte é justa na média', () => {
  const valores = c.situacoes.flatMap((s) => (s.tipo === 'sorte' && !s.profissoes.length ? s.versoes.map((v) => v.dinheiro) : []))
  expect(Math.abs(valores.reduce((a, b) => a + b, 0) / valores.length)).toBeLessThan(60)
})
test('piada interna usa o mesmo molde, e a errada é recusada', () => {
  const molde = { id: 'nossa', tipo: 'sorte', titulo: 'Nossa', fala: 'Só a gente entende.', efeito: { dinheiro: 10 }, montagem: { cenario: 'sala', objetos: [], ator: { antes: 'parado', susto: 'cima' } } }
  expect(preparaInternas(RAIZ, [molde])).toMatchObject([{ id: 'nossa', interna: true, versoes: [{ titulo: 'Nossa' }] }])
  expect(() => preparaInternas(RAIZ, [{ ...molde, montagem: { ...molde.montagem, cenario: 'lua' } }])).toThrow('lua')
})
