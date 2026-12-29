import { describe, expect, test } from 'vitest'
import { conteudo, muda } from './apoio-teste.ts'
import { classifica, faixa } from './dinheiro.ts'
import { criaPartida } from './partida.ts'

const com = (saldos: number[]) => {
  const ids = conteudo.personagens.slice(0, saldos.length).map((p) => p.id)
  const r = criaPartida(ids, 1, conteudo)
  if (!r.ok) throw new Error(r.motivo)
  return { ids, p: saldos.reduce((p, dinheiro, i) => muda(p, ids[i]!, { dinheiro }), r.partida) }
}
const faixas = (saldos: number[]) => {
  const { ids, p } = com(saldos)
  return ids.map((id) => faixa(p, id))
}

describe('faixas da reviravolta', () => {
  test('com 2, um em cada ponta', () => expect(faixas([100, 900])).toEqual(['baixo', 'cima']))
  test('com 3, um em cada faixa', () => expect(faixas([500, 100, 900])).toEqual(['meio', 'baixo', 'cima']))
  test('com 7, dois em cada ponta', () =>
    expect(faixas([1, 2, 3, 4, 5, 6, 7])).toEqual(['baixo', 'baixo', 'meio', 'meio', 'meio', 'cima', 'cima']))
  test('empate com outra faixa conta como meio', () => {
    expect(faixas([500, 500])).toEqual(['meio', 'meio'])
    expect(faixas([100, 100, 900])).toEqual(['meio', 'meio', 'cima'])
  })
  test('empate dentro da mesma faixa continua nela', () =>
    expect(faixas([1, 1, 3, 4, 7, 7])).toEqual(['baixo', 'baixo', 'meio', 'meio', 'cima', 'cima']))
})

describe('classificação', () => {
  test('usa dinheiro mais bens menos dívida, e empate divide o lugar', () => {
    const { ids, p } = com([1000, 3000, 1000, 500])
    const q = muda(muda(p, ids[1]!, { divida: 2500 }), ids[3]!, { bens: [{ id: 'casa', valor: 500 }] })
    expect(classifica(q).map((r) => [r.jogador, r.lugar, r.patrimonio])).toEqual([
      [ids[0], 1, 1000], [ids[2], 1, 1000], [ids[3], 1, 1000], [ids[1], 4, 500],
    ])
  })
  test('quem ainda está na trilha pode vencer', () => {
    const { ids, p } = com([1000, 5000, 1000])
    const q = { ...p, chegadas: [ids[0]!, ids[2]!], etapa: { tipo: 'fim' as const } }
    expect(classifica(q)[0]!.jogador).toBe(ids[1])
  })
})
