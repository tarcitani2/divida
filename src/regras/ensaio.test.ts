import { describe, expect, test } from 'vitest'
import { Ensaio } from '../contratos/ensaio.ts'
import type { Partida } from '../contratos/partida.ts'
import { conteudo, jogador, muda, soCasas } from './apoio-teste.ts'
import { ensaia } from './ensaio.ts'
import { criaPartida } from './partida.ts'

const criada = criaPartida(['azul', 'verde', 'roxo', 'rosa'], 1, conteudo)
if (!criada.ok) throw new Error(criada.motivo)
const nova = criada.partida
type Pedido = Parameters<typeof ensaia>[1]
const manda = (e: Pedido, p: Partida = nova, c = conteudo) => {
  const r = ensaia(p, e, c)
  if (!r.ok) throw new Error(r.motivo)
  return { p: r.partida, a: r.acontecimentos }
}

describe('ensaio', () => {
  test('sorte escolhida sobe ao palco, mexe no dinheiro e passa a vez', () => {
    const { p, a } = manda({ tipo: 'situacao', id: 'perde', versao: 0 })
    expect(a[0]).toMatchObject({ tipo: 'situacao', jogador: nova.vez, titulo: 'perde', valor: -800 })
    expect(jogador(p, nova.vez).dinheiro).toBe(1200)
    expect(p.vez).not.toBe(nova.vez)
  })
  test('aposta e mista esperam a escolha, com o texto pedido', () => {
    expect(manda({ tipo: 'situacao', id: 'aposta', versao: 1 }).p).toMatchObject({ vez: nova.vez, etapa: { tipo: 'aposta', situacao: 'aposta', versao: 1 } })
  })
  test('reviravolta sai do lado da situação pedida, sem sorteio de lado', () => {
    for (let semente = 1; semente < 20; semente++) {
      const p = { ...nova, sorteio: semente }
      expect(manda({ tipo: 'situacao', id: 'vira-ganha', versao: 0 }, p).a[0]).toMatchObject({ titulo: 'ganha' })
      const perde = manda({ tipo: 'situacao', id: 'vira-perde', versao: 0 }, p).a[0]
      expect(perde?.tipo === 'situacao' && perde.valor).toBeLessThan(0)
    }
  })
  test('profissão pedida troca a que a pessoa tinha e sai de quem estava com ela', () => {
    const outro = nova.ordem[1]!
    const antes = muda(muda(nova, outro, { profissao: 'p3' }), nova.vez, { profissao: 'p1' })
    const { p, a } = manda({ tipo: 'profissao', id: 'p3' }, antes)
    expect([jogador(p, nova.vez).profissao, jogador(p, outro).profissao]).toEqual(['p3', null])
    expect(a[0]).toMatchObject({ tipo: 'profissao', profissao: 'p3' })
  })
  test('minigame pedido fica escrito na etapa', () => expect(manda({ tipo: 'minigame', qual: 'racha' }).p.etapa).toMatchObject({ tipo: 'minigame', qual: 'racha' }))
  test('andar para na casa pedida e ela acontece', () => {
    const c = soCasas('sorte')
    const { p, a } = manda({ tipo: 'andar', casas: 5 }, nova, c)
    expect(a[0]).toEqual({ tipo: 'girou', jogador: nova.vez, valor: 5 })
    expect(jogador(p, nova.vez).posicao).toEqual({ trecho: 'inicio', casa: 4 })
    expect(a.some((x) => x.tipo === 'situacao')).toBe(true)
  })
  test('ir para o fim de um trecho deixa a bifurcação ou a chegada a um passo', () => {
    const { p } = manda({ tipo: 'ir', trecho: 'inicio' })
    expect(p.vez).toBe(nova.vez)
    expect(manda({ tipo: 'andar', casas: 1 }, p).p.etapa).toEqual({ tipo: 'caminho', passos: 1 })
    expect(manda({ tipo: 'andar', casas: 1 }, manda({ tipo: 'ir', trecho: 'final' }).p).p.chegadas).toEqual([nova.vez])
  })
  test('tirar mais dinheiro do que há vira empréstimo, na vez da mesma pessoa', () => {
    const { p, a } = manda({ tipo: 'dinheiro', valor: -3000 })
    expect(p.vez).toBe(nova.vez)
    expect(jogador(p, nova.vez)).toMatchObject({ dinheiro: 0, divida: 1200 })
    expect(a.map((x) => x.tipo)).toEqual(['dinheiro', 'emprestimo'])
  })
  test('votação abre com três na chegada e a vez de quem falta', () => {
    const { p } = manda({ tipo: 'votacao' })
    expect(p.chegadas).toHaveLength(3)
    expect(p.chegadas).not.toContain(p.vez)
  })
  test('fim termina com patrimônios diferentes', () => {
    const { p, a } = manda({ tipo: 'fim' })
    expect(p.etapa.tipo).toBe('fim')
    expect(a.at(-1)).toEqual({ tipo: 'fim', porVoto: false })
    expect(new Set(p.jogadores.map((j) => j.dinheiro - j.divida)).size).toBe(4)
  })
  test('uma escolha pendente é largada, e a partida recebida nunca muda', () => {
    const pendente = manda({ tipo: 'situacao', id: 'aposta', versao: 0 }).p
    const copia = structuredClone(pendente)
    expect(manda({ tipo: 'andar', casas: 1 }, pendente).a[0]).toMatchObject({ tipo: 'girou' })
    expect(pendente).toEqual(copia)
  })
  test('recusa o que não existe, o que já acabou e o que está no meio de um minigame', () => {
    for (const e of [{ tipo: 'situacao', id: 'x', versao: 0 }, { tipo: 'situacao', id: 'ganha', versao: 9 }, { tipo: 'profissao', id: 'x' }, { tipo: 'ir', trecho: 'x' }] as Pedido[]) expect(ensaia(nova, e, conteudo).ok).toBe(false)
    for (const p of [manda({ tipo: 'fim' }).p, manda({ tipo: 'minigame', qual: 'batata' }).p]) expect(ensaia(p, { tipo: 'andar', casas: 1 }, conteudo).ok).toBe(false)
    const dupla = criaPartida(['azul', 'verde'], 1, conteudo)
    expect(dupla.ok && ensaia(dupla.partida, { tipo: 'votacao' }, conteudo).ok).toBe(false)
  })
  test('o endereço da página manda número em texto', () => expect(Ensaio.parse({ tipo: 'andar', casas: '3' })).toEqual({ tipo: 'andar', casas: 3 }))
})
