import { expect, test } from 'vitest'
import ilha from '../../../arte/folhas/ilha.json' with { type: 'json' }
import folha from '../../../arte/folhas/mapa.json' with { type: 'json' }
import mapa from '../../../conteudo/mapa.json' with { type: 'json' }
import { Mapa } from '../../contratos/conteudo.ts'
import { passos } from './caminho.ts'

const m = Mapa.parse(mapa)

test('anda casa por casa dentro do trecho', () => {
  expect(passos(m, { trecho: 'inicio', casa: -1 }, { trecho: 'inicio', casa: 2 })).toEqual([0, 1, 2].map((casa) => ({ trecho: 'inicio', casa })))
})
test('atravessa a bifurcação pelo caminho certo e emenda no final', () => {
  expect(passos(m, { trecho: 'inicio', casa: 28 }, { trecho: 'rua', casa: 1 })).toEqual([
    { trecho: 'inicio', casa: 29 }, { trecho: 'rua', casa: 0 }, { trecho: 'rua', casa: 1 },
  ])
  expect(passos(m, { trecho: 'passarela', casa: 25 }, { trecho: 'final', casa: 0 })).toEqual([{ trecho: 'final', casa: 0 }])
})
test('parado não anda', () => expect(passos(m, { trecho: 'rua', casa: 3 }, { trecho: 'rua', casa: 3 })).toEqual([]))

test('a ilha pintada segue o mapa: se falhar, rode npm run pinta', () => {
  for (const t of m.trechos) expect(ilha.trechos[t.id as keyof typeof ilha.trechos]).toHaveLength(t.casas.length)
  const pecas = Object.keys(folha.frames)
  for (const i of [...ilha.itens, ...ilha.ponte]) expect(pecas).toContain('variacao' in i && i.variacao ? `${i.peca}-${i.variacao}` : i.peca)
})
