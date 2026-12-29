import { join } from 'node:path'
import { expect, test } from 'vitest'
import { leConteudo } from './conteudo.ts'

test('todo o conteúdo do jogo passa nos esquemas', () => {
  const c = leConteudo(join(import.meta.dirname, '../..'))
  expect(c.personagens).toHaveLength(12)
  expect(c.situacoes.length).toBeGreaterThanOrEqual(3)
  expect(c.mapa.trechos.find((t) => t.id === 'passarela')?.dobro).toBe(true)
})
