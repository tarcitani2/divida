import { describe, expect, test } from 'vitest'
import type { Partida } from '../contratos/partida.ts'
import { conteudo, soCasas } from './apoio-teste.ts'
import { aplica, criaPartida } from './partida.ts'
import { acontecimentosVisiveis, visaoDe } from './visao.ts'

const r = criaPartida(['azul', 'verde', 'roxo'], 1, conteudo)
if (!r.ok) throw new Error(r.motivo)
const nova = r.partida
const comChegada: Partida = { ...nova, chegadas: [nova.ordem[0]!] }
const totais = (p: Partida, meus: string[]) => visaoDe(p, meus, conteudo).jogadores.filter((j) => j.totais).map((j) => j.id)

describe('o que a tela recebe', () => {
  test('nunca vai semente, sorteio, baralho nem extrato', () => {
    const texto = JSON.stringify(visaoDe(nova, ['azul'], conteudo))
    for (const segredo of ['semente', 'sorteio', 'baralho', 'extrato']) expect(texto).not.toContain(segredo)
  })
  test('antes da primeira chegada, todos veem os totais de todos', () => expect(totais(nova, ['azul'])).toHaveLength(3))
  test('depois dela, cada tela só recebe o próprio total', () => expect(totais(comChegada, ['azul'])).toEqual(['azul']))
  test('tela dividida por mais de uma pessoa não recebe nenhum', () =>
    expect(totais(comChegada, ['azul', 'verde'])).toEqual([]))
  test('no fim, os totais voltam com a classificação', () => {
    const v = visaoDe({ ...comChegada, etapa: { tipo: 'fim' } }, ['azul'], conteudo)
    expect(v.jogadores.every((j) => j.totais)).toBe(true)
    expect(v.resultado).toHaveLength(3)
  })
  test('empréstimo alheio não vaza depois da primeira chegada', () => {
    const lista = [
      { tipo: 'dinheiro' as const, jogador: 'verde', motivo: 'sorte' as const, valor: -800 },
      { tipo: 'emprestimo' as const, jogador: 'verde', valor: 500, divida: 600 },
    ]
    expect(acontecimentosVisiveis(lista, nova, ['azul'])).toHaveLength(2)
    expect(acontecimentosVisiveis(lista, comChegada, ['azul'])).toHaveLength(1)
    expect(acontecimentosVisiveis(lista, comChegada, ['verde'])).toHaveLength(2)
  })
  test('as opções já vão com os valores, em dobro na passarela', () => {
    const c = soCasas('aposta', { dobro: true })
    const giro = aplica(nova, { tipo: 'girar' }, c, nova.ordem)
    if (!giro.ok) throw new Error(giro.motivo)
    expect(visaoDe(giro.partida, [], c).opcoes).toEqual([
      { id: 'seguro', texto: 'calmo', dobro: true, valores: [400] },
      { id: 'arriscado', texto: 'doido', dobro: true, valores: [1800, -1000] },
    ])
  })
})
