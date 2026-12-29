import { describe, expect, test } from 'vitest'
import type { Acao, Partida } from '../contratos/partida.ts'
import type { Conteudo } from '../contratos/conteudo.ts'
import { conteudo, jogador, muda, soCasas } from './apoio-teste.ts'
import { acaoSegura, aplica, criaPartida } from './partida.ts'

const cria = (ids: string[], c: Conteudo = conteudo, semente = 1): Partida => {
  const r = criaPartida(ids, semente, c)
  if (!r.ok) throw new Error(r.motivo)
  return r.partida
}
const age = (p: Partida, acao: Acao, c: Conteudo = conteudo, conectados = p.ordem) => {
  const r = aplica(p, acao, c, conectados)
  if (!r.ok) throw new Error(r.motivo)
  return r
}
const quase = { trecho: 'final', casa: 0 } // última casa de soCasas: o próximo giro chega
const gira: Acao = { tipo: 'girar' }

describe('preparação', () => {
  test('sorteia a ordem com a semente e conta como acontecimento', () => {
    const ids = ['azul', 'verde', 'roxo', 'rosa', 'lima']
    const r = criaPartida(ids, 7, conteudo)
    if (!r.ok) throw new Error(r.motivo)
    expect([...r.partida.ordem].sort()).toEqual([...ids].sort())
    expect(r.acontecimentos).toEqual([{ tipo: 'ordem', ordem: r.partida.ordem }])
    expect(cria(ids, conteudo, 7).ordem).toEqual(r.partida.ordem)
    const ordens = new Set([1, 2, 3, 4, 5, 6].map((s) => cria(ids, conteudo, s).ordem.join()))
    expect(ordens.size).toBeGreaterThan(1)
  })
  test('todos começam na largada, com o dinheiro inicial e sem profissão, bens ou dívida', () => {
    expect(jogador(cria(['azul', 'verde']), 'azul')).toEqual({
      id: 'azul', profissao: null, bens: [], divida: 0, dinheiro: 2000, posicao: { trecho: 'inicio', casa: -1 },
    })
  })
  test.each([
    [['azul', 'azul'], 'repetido'],
    [['azul'], 'de 2 a 12'],
    [['azul', 'inventado'], 'não existe'],
  ])('recusa %j', (ids, motivo) => {
    expect(criaPartida(ids, 1, conteudo)).toEqual({ ok: false, motivo: expect.stringContaining(motivo) })
  })
})

describe('turno', () => {
  test('gira, anda e passa a vez na ordem sorteada', () => {
    const p = cria(['azul', 'verde'])
    const r = age(p, gira)
    const giro = r.acontecimentos.find((a) => a.tipo === 'girou')!
    expect(jogador(r.partida, p.vez).posicao).toEqual({ trecho: 'inicio', casa: giro.valor - 1 })
    expect(r.partida.vez).toBe(p.ordem[1])
    expect(r.partida.turno).toBe(2)
  })
  test('ação fora de hora é recusada e não altera nada', () => {
    const p = cria(['azul', 'verde'])
    const antes = structuredClone(p)
    expect(aplica(p, { tipo: 'escolher', opcao: 'seguro' }, conteudo, p.ordem).ok).toBe(false)
    expect(aplica(p, { tipo: 'votar', jogador: 'azul', encerrar: true }, conteudo, p.ordem).ok).toBe(false)
    expect(p).toEqual(antes)
  })
  test('aplicar uma ação não altera a partida recebida', () => {
    const p = cria(['azul', 'verde'])
    const antes = structuredClone(p)
    age(p, gira)
    expect(p).toEqual(antes)
  })
})

describe('bifurcação', () => {
  const c = { ...conteudo, economia: { ...conteudo.economia, roleta: [4] } }
  const naPonta = (casa: number) => {
    const p = cria(['azul', 'verde'], c)
    return { p: muda(p, p.vez, { posicao: { trecho: 'inicio', casa } }), eu: p.vez }
  }
  test('para, espera a escolha e anda o resto pelo caminho escolhido', () => {
    const { p, eu } = naPonta(28)
    const parado = age(p, gira, c).partida
    expect(jogador(parado, eu).posicao).toEqual({ trecho: 'inicio', casa: 29 })
    expect(parado.etapa).toEqual({ tipo: 'caminho', passos: 3 })
    expect(parado.vez).toBe(eu)
    const depois = age(parado, { tipo: 'escolher', opcao: 'rua' }, c)
    expect(jogador(depois.partida, eu).posicao).toEqual({ trecho: 'rua', casa: 2 })
  })
  test('parar bem na última casa resolve a casa; a escolha fica para o próximo giro', () => {
    const { p, eu } = naPonta(25)
    const r = age(p, gira, c).partida
    expect(jogador(r, eu).posicao).toEqual({ trecho: 'inicio', casa: 29 })
    expect(r.vez).not.toBe(eu)
  })
  test('recusa caminho que não existe ali', () => {
    const { p } = naPonta(28)
    const parado = age(p, gira, c).partida
    expect(aplica(parado, { tipo: 'escolher', opcao: 'final' }, c, p.ordem).ok).toBe(false)
  })
})

describe('casas', () => {
  test('sorte aplica o valor da situação e só repete depois de rodar a lista', () => {
    const c = soCasas('sorte')
    let p = cria(['azul', 'verde'], c)
    const titulos: string[] = []
    for (let i = 0; i < 6; i++) {
      const r = age(p, gira, c)
      p = r.partida
      for (const a of r.acontecimentos) if (a.tipo === 'situacao') titulos.push(a.titulo)
    }
    expect(titulos.slice(0, 3).sort()).toEqual(['conta', 'ganha', 'perde'])
    expect(titulos.slice(3).sort()).toEqual(['conta', 'ganha', 'perde'])
  })
  test('aposta segura paga sempre o mesmo', () => {
    const c = soCasas('aposta')
    const p = cria(['azul', 'verde'], c)
    const r = age(age(p, gira, c).partida, { tipo: 'escolher', opcao: 'seguro' }, c).partida
    expect(jogador(r, p.vez).dinheiro).toBe(2200)
  })
  test('aposta arriscada ganha ou perde os valores da economia', () => {
    const c = soCasas('aposta')
    const saldos = new Set(
      Array.from({ length: 30 }, (_, s) => {
        const p = cria(['azul', 'verde'], c, s)
        return jogador(age(age(p, gira, c).partida, { tipo: 'escolher', opcao: 'arriscado' }, c).partida, p.vez).dinheiro
      }),
    )
    expect([...saldos].sort()).toEqual([1500, 2900])
  })
  test('mista tira um valor dentro da faixa escolhida', () => {
    const c = soCasas('mista')
    for (let s = 0; s < 50; s++) {
      const p = cria(['azul', 'verde'], c, s)
      const ganho = jogador(age(age(p, gira, c).partida, { tipo: 'escolher', opcao: 'cauteloso' }, c).partida, p.vez).dinheiro - 2000
      expect(Number.isInteger(ganho) && ganho >= -100 && ganho <= 300).toBe(true)
    }
  })
  test('passarela vale em dobro', () => {
    const c = soCasas('aposta', { dobro: true })
    const p = cria(['azul', 'verde'], c)
    const r = age(age(p, gira, c).partida, { tipo: 'escolher', opcao: 'seguro' }, c).partida
    expect(jogador(r, p.vez).dinheiro).toBe(2400)
  })
  test('pagamento paga ao passar e ao parar, uma vez por casa', () => {
    const c = soCasas('pagamento')
    c.economia.roleta = [3]
    const p = cria(['azul', 'verde'], c)
    expect(jogador(age(p, gira, c).partida, p.vez).dinheiro).toBe(2750)
  })
  test('profissão é sorteada na primeira vez e vale como sorte na segunda', () => {
    const c = soCasas('profissao')
    const p = cria(['azul', 'verde'], c)
    const um = age(p, gira, c)
    expect(jogador(um.partida, p.vez)).toMatchObject({ profissao: expect.stringMatching(/^p\d+$/), dinheiro: 2000 })
    const dois = age(age(um.partida, gira, c).partida, gira, c)
    expect(dois.acontecimentos.some((a) => a.tipo === 'situacao')).toBe(true)
  })
  test('reviravolta nunca tira tudo de quem está na frente', () => {
    const c = soCasas('reviravolta')
    c.economia.reviravolta = { ...c.economia.reviravolta, chanceBoa: { baixo: 0, meio: 0, cima: 0 } }
    const p = cria(['azul', 'verde'], c)
    const r = jogador(age(p, gira, c).partida, p.vez).dinheiro
    expect(r).toBeGreaterThanOrEqual(1400)
    expect(r).toBeLessThanOrEqual(1800)
  })
})

test.each([
  ['aposta', 'seguro'],
  ['mista', 'cauteloso'],
] as const)('jogada por quem sumiu escolhe a opção segura na %s', (tipo, opcao) => {
  const c = soCasas(tipo)
  const p = cria(['azul', 'verde'], c)
  expect(acaoSegura(p, c)).toEqual(gira)
  expect(acaoSegura(age(p, gira, c).partida, c)).toEqual({ tipo: 'escolher', opcao })
})
test('jogada por quem sumiu vai pela rua, não pela passarela', () => {
  const p = cria(['azul', 'verde'])
  expect(acaoSegura({ ...p, etapa: { tipo: 'caminho', passos: 1 } }, conteudo)).toEqual({ tipo: 'escolher', opcao: 'rua' })
})

test('empréstimo cobre a diferença com 20% de juros e o saldo fica em zero', () => {
  const c = soCasas('sorte')
  c.situacoes = c.situacoes.filter((s) => s.id === 'perde')
  const p = cria(['azul', 'verde'], c)
  const r = age(muda(p, p.vez, { dinheiro: 300 }), gira, c)
  expect(jogador(r.partida, p.vez)).toMatchObject({ dinheiro: 0, divida: 600 })
  expect(r.acontecimentos).toContainEqual({ tipo: 'emprestimo', jogador: p.vez, valor: 500, divida: 600 })
})

describe('chegada e fim', () => {
  const c = soCasas('pagamento')
  const naReta = (ids: string[], quantos: number) => {
    let p = cria(ids, c)
    for (const id of p.ordem.slice(0, quantos)) p = muda(p, id, { posicao: quase })
    return p
  }
  const chegam = (p: Partida, n: number) => {
    for (let i = 0; i < n; i++) p = age(p, gira, c).partida
    return p
  }
  const cinco = ['azul', 'verde', 'roxo', 'rosa', 'lima']

  test('quem chega ganha o bônus da ordem de chegada e não joga mais', () => {
    let p = naReta(cinco.slice(0, 4), 2)
    const [a, b] = p.ordem
    p = chegam(p, 2)
    expect(p.chegadas).toEqual([a, b])
    expect(jogador(p, a!).dinheiro).toBe(3000)
    expect(jogador(p, b!).dinheiro).toBe(2600)
    p = chegam(p, 2)
    expect(p.vez).toBe(p.ordem[2])
  })
  test('a partida termina quando todos chegam, com o maior patrimônio em primeiro', () => {
    let p = naReta(['azul', 'verde'], 2)
    const [a, b] = p.ordem
    p = muda(p, b!, { dinheiro: 9000 })
    const r = age(age(p, gira, c).partida, gira, c)
    expect(r.partida.etapa.tipo).toBe('fim')
    expect(r.acontecimentos.at(-1)).toEqual({ tipo: 'fim', porVoto: false })
    expect(r.partida.chegadas).toEqual([a, b])
    expect(aplica(r.partida, gira, c, p.ordem).ok).toBe(false)
  })
  test('votação só abre com três na chegada', () => {
    const p = chegam(naReta(cinco, 3), 2)
    expect(aplica(p, { tipo: 'votar', jogador: 'azul', encerrar: true }, c, p.ordem).ok).toBe(false)
    const r = age(p, gira, c)
    expect(r.acontecimentos.at(-1)).toEqual({ tipo: 'votacao' })
    expect(r.partida.etapa.tipo).toBe('girar')
  })
  const vota = (p: Partida, ids: string[], encerrar = true) =>
    ids.reduce((q, id) => age(q, { tipo: 'votar', jogador: id, encerrar }, c).partida, p)

  test('aprovada por mais da metade, encerra só quando o turno atual termina', () => {
    let p = chegam(naReta(cinco, 3), 3)
    p = vota(p, p.ordem.slice(0, 3))
    expect(p.etapa.tipo).toBe('girar')
    const r = age(p, gira, c)
    expect(r.partida.etapa.tipo).toBe('fim')
    expect(r.acontecimentos.at(-1)).toEqual({ tipo: 'fim', porVoto: true })
  })
  test('metade exata não basta: quem não vota conta como não', () => {
    let p = chegam(naReta([...cinco, 'vinho'], 3), 3)
    p = vota(p, p.ordem.slice(0, 3))
    expect(age(p, gira, c).partida.etapa.tipo).toBe('girar')
  })
  test('o voto pode mudar', () => {
    let p = chegam(naReta(cinco, 3), 3)
    p = vota(p, p.ordem.slice(0, 3))
    p = vota(p, [p.ordem[0]!], false)
    p = age(p, gira, c).partida
    expect(p.etapa.tipo).toBe('girar')
    p = vota(p, [p.ordem[0]!])
    expect(age(p, gira, c).partida.etapa.tipo).toBe('fim')
  })
  test('só conta quem está conectado', () => {
    let p = chegam(naReta(cinco, 3), 3)
    p = vota(p, p.ordem.slice(0, 2))
    expect(age(p, gira, c, p.ordem.slice(0, 3)).partida.etapa.tipo).toBe('fim')
    expect(age(p, gira, c, p.ordem.slice(1)).partida.etapa.tipo).toBe('girar')
  })
})
