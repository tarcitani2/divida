import { join } from 'node:path'
import { beforeEach, describe, expect, test } from 'vitest'
import type { Pedido } from '../contratos/mensagens.ts'
import type { Partida } from '../contratos/partida.ts'
import { leConteudo } from './conteudo.ts'
import { criaSala, type Tela } from './sala.ts'

const conteudo = leConteudo(join(import.meta.dirname, '../..'))
const abre = (salva: Partida | null = null) => {
  const gravadas: Partida[] = []
  const sala = criaSala(conteudo, { salva, alerta: null, grava: (p) => gravadas.push(p) })
  const tela = () => {
    const recebidos: any[] = []
    const t: Tela = { avisa: (a) => recebidos.push(a) }
    sala.entra(t)
    return { pede: (p: Pedido) => sala.recebe(t, p), sai: () => sala.sai(t), ultimo: () => recebidos.at(-1), recebidos }
  }
  return { tela, gravadas }
}
let mesa: ReturnType<typeof abre>
beforeEach(() => { mesa = abre() })
const girar = (turno: number): Pedido => ({ tipo: 'jogar', turno, acao: { tipo: 'girar' } })

describe('escolha', () => {
  test('personagem já pego por outra tela é recusado', () => {
    const [a, b] = [mesa.tela(), mesa.tela()]
    a.pede({ tipo: 'pegar', personagem: 'azul' })
    b.pede({ tipo: 'pegar', personagem: 'azul' })
    expect(b.ultimo()).toMatchObject({ tipo: 'recusa' })
    expect(a.ultimo().escolhas).toEqual([{ personagem: 'azul', minha: true }])
  })
  test('quem fecha a tela solta o que escolheu', () => {
    const [a, b] = [mesa.tela(), mesa.tela()]
    a.pede({ tipo: 'pegar', personagem: 'azul' })
    expect(b.ultimo().escolhas).toEqual([{ personagem: 'azul', minha: false }])
    a.sai()
    expect(b.ultimo().escolhas).toEqual([])
  })
  test('uma tela leva no máximo quatro, e só com personagem que existe', () => {
    const a = mesa.tela()
    for (const personagem of ['azul', 'verde', 'roxo', 'rosa', 'lima']) a.pede({ tipo: 'pegar', personagem })
    expect(a.ultimo()).toMatchObject({ tipo: 'recusa' })
    const b = mesa.tela()
    b.pede({ tipo: 'pegar', personagem: 'inventado' })
    expect(b.ultimo()).toMatchObject({ tipo: 'recusa' })
  })
  test('não começa com menos de dois', () => {
    const a = mesa.tela()
    a.pede({ tipo: 'pegar', personagem: 'azul' })
    a.pede({ tipo: 'comecar' })
    expect(a.ultimo()).toMatchObject({ tipo: 'recusa' })
  })
})

describe('partida', () => {
  const comeca = () => {
    const [a, b] = [mesa.tela(), mesa.tela()]
    a.pede({ tipo: 'pegar', personagem: 'azul' })
    b.pede({ tipo: 'pegar', personagem: 'verde' })
    a.pede({ tipo: 'comecar' })
    const vezDoAzul = a.ultimo().partida.vez === 'azul'
    return { a, b, daVez: vezDoAzul ? a : b, fora: vezDoAzul ? b : a }
  }
  test('todas as telas recebem a ordem, e tudo é gravado', () => {
    const { a, b } = comeca()
    expect(a.ultimo().acontecimentos[0].tipo).toBe('ordem')
    expect(b.ultimo().meus).toEqual(['verde'])
    expect(mesa.gravadas).toHaveLength(1)
  })
  test('só quem está na vez joga', () => {
    const { daVez, fora } = comeca()
    fora.pede(girar(1))
    expect(fora.ultimo()).toMatchObject({ tipo: 'recusa' })
    daVez.pede(girar(1))
    expect(daVez.ultimo().partida.turno).toBe(2)
    expect(mesa.gravadas).toHaveLength(2)
  })
  test('clique repetido não vale para o turno seguinte', () => {
    const a = mesa.tela()
    for (const personagem of ['azul', 'verde']) a.pede({ tipo: 'pegar', personagem })
    a.pede({ tipo: 'comecar' })
    a.pede(girar(1))
    const antes = a.recebidos.length
    a.pede(girar(1))
    expect(a.recebidos).toHaveLength(antes)
    expect(mesa.gravadas.at(-1)!.turno).toBe(2)
  })
  test('ninguém vota por outra tela', () => {
    const { fora, daVez } = comeca()
    const alheio = daVez.ultimo().meus[0]
    fora.pede({ tipo: 'jogar', turno: 1, acao: { tipo: 'votar', jogador: alheio, encerrar: true } })
    expect(fora.ultimo()).toEqual({ tipo: 'recusa', motivo: 'Esse jogador é de outra tela.' })
  })
  test('lugar de quem saiu pode ser jogado por quem ficou', () => {
    const { daVez, fora } = comeca()
    daVez.sai()
    expect(fora.ultimo().meus).toHaveLength(2)
    fora.pede(girar(1))
    expect(fora.ultimo().partida.turno).toBe(2)
  })
  test('partida salva volta para a primeira tela que abrir', () => {
    comeca()
    const a = abre(mesa.gravadas[0]).tela()
    expect(a.recebidos.map((m) => m.tipo)).toEqual(['sala'])
    expect(a.ultimo().meus).toHaveLength(2)
    a.pede(girar(1))
    expect(a.ultimo().partida.turno).toBe(2)
  })
})
