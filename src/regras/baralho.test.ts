import { expect, test } from 'vitest'
import type { Conteudo } from '../contratos/conteudo.ts'
import type { Acao, Partida } from '../contratos/partida.ts'
import { conteudo, soCasas, sorte } from './apoio-teste.ts'
import { aplica, criaPartida } from './partida.ts'
import { visaoDe } from './visao.ts'

const comeca = (c: Conteudo) => {
  const r = criaPartida(['azul', 'verde'], 11, c)
  if (!r.ok) throw new Error(r.motivo)
  return r.partida
}
const age = (p: Partida, acao: Acao, c: Conteudo) => {
  const r = aplica(p, acao, c, p.ordem)
  if (!r.ok) throw new Error(r.motivo)
  return { p: r.partida, cena: r.acontecimentos.find((a) => a.tipo === 'situacao'), valor: r.acontecimentos.find((a) => a.tipo === 'dinheiro')?.valor }
}
const gira: Acao = { tipo: 'girar' }

test('a aposta mostra a pergunta antes e só sobe ao palco depois da escolha', () => {
  const c = soCasas('aposta')
  const parou = age(comeca(c), gira, c)
  expect(parou.cena).toBeUndefined()
  const v = visaoDe(parou.p, [], c)
  expect(v.pergunta).toMatchObject({ texto: 'E aí?' })
  expect(v.opcoes.map((o) => o.texto)).toEqual(['calmo', 'doido'])
  const calmo = age(parou.p, { tipo: 'escolher', opcao: 'seguro' }, c)
  expect(calmo.cena).toMatchObject({ titulo: v.pergunta!.titulo, fala: 'calma', valor: calmo.valor })
  expect(visaoDe(calmo.p, [], c).pergunta).toBeNull()
})
test('arriscou: a fala combina com o resultado', () => {
  const c = soCasas('aposta')
  let p = comeca(c)
  const falas = new Set<string>()
  for (let i = 0; i < 30; i++) {
    const r = age(age(p, gira, c).p, { tipo: 'escolher', opcao: 'arriscado' }, c)
    expect(r.cena!.fala).toBe(r.valor! > 0 ? 'deu' : 'não deu')
    falas.add(r.cena!.fala)
    p = r.p
  }
  expect(falas.size).toBe(2)
})
test('a reviravolta escolhe a cena pelo lado do valor', () => {
  const c = soCasas('reviravolta')
  let p = comeca(c)
  for (let i = 0; i < 30; i++) {
    const r = age(p, gira, c)
    expect(r.cena!.titulo).toBe(r.valor! > 0 ? 'ganha' : 'perde')
    p = r.p
  }
})
test('a mesma situação volta com outra variação, até todas saírem', () => {
  const base = soCasas('sorte')
  const c: Conteudo = { ...base, situacoes: [{ ...sorte('so', 10), tipo: 'sorte', versoes: ['a', 'b', 'c'].map((titulo) => ({ titulo, fala: '', dinheiro: 10 })) }] }
  let p = comeca(c)
  const titulos = Array.from({ length: 6 }, () => {
    const r = age(p, gira, c)
    p = r.p
    return r.cena!.titulo
  })
  expect(new Set(titulos.slice(0, 3)).size).toBe(3)
  expect(titulos.slice(3)).toEqual(titulos.slice(0, 3))
})
test('as internas da turma saem antes das outras', () => {
  const base = soCasas('sorte')
  const c: Conteudo = { ...base, situacoes: [...conteudo.situacoes, sorte('nossa 1', 5, { interna: true }), sorte('nossa 2', 5, { interna: true })] }
  let p = comeca(c)
  const titulos = Array.from({ length: 5 }, () => {
    const r = age(p, gira, c)
    p = r.p
    return r.cena!.titulo
  })
  expect(titulos.slice(0, 2).sort()).toEqual(['nossa 1', 'nossa 2'])
  expect(new Set(titulos).size).toBe(5)
})
