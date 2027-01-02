import { expect, test } from 'vitest'
import { conteudo } from './apoio-teste.ts'
import { joga } from './simulacao.ts'

test('mil partidas de 2 a 12 jogadores terminam, e o extrato fecha com o dinheiro', () => {
  for (let s = 0; s < 1000; s++) {
    const { partida: p } = joga(2 + (s % 11), s, conteudo)
    expect(p.etapa.tipo).toBe('fim')
    expect(p.chegadas).toHaveLength(p.ordem.length)
    for (const j of p.jogadores) {
      const linhas = p.extrato.filter((l) => l.jogador === j.id)
      expect(linhas.reduce((t, l) => t + l.valor, 0)).toBe(j.dinheiro)
      expect(linhas.reduce((t, l) => t + l.divida, 0)).toBe(j.divida)
    }
  }
}, 30_000) // são mil partidas: com a máquina ocupada, passa dos 5 s de praxe

test('mesma semente e mesmas escolhas dão o mesmo jogo', () => {
  expect(joga(5, 42, conteudo)).toEqual(joga(5, 42, conteudo))
})
