import { expect, test } from 'vitest'
import type { Conteudo } from '../contratos/conteudo.ts'
import { conteudo, jogador, muda, soCasas } from './apoio-teste.ts'
import { opcoes } from './casas.ts'
import { aplica, criaPartida } from './partida.ts'

const comeca = (c: Conteudo, quantos = 2) => {
  const r = criaPartida(c.personagens.slice(0, quantos).map((x) => x.id), 7, c)
  if (!r.ok) throw new Error(r.motivo)
  return r.partida
}
const gira = (p: ReturnType<typeof comeca>, c: Conteudo) => {
  const r = aplica(p, { tipo: 'girar' }, c, p.ordem)
  if (!r.ok) throw new Error(r.motivo)
  return r
}

test('doze jogadores saem com doze profissões diferentes', () => {
  const c = soCasas('profissao')
  let p = comeca(c, 12)
  for (let i = 0; i < 12; i++) p = gira(p, c).partida
  expect(new Set(p.jogadores.map((j) => j.profissao)).size).toBe(12)
  expect(p.jogadores.every((j) => c.profissoes.some((x) => x.id === j.profissao))).toBe(true)
})

test('o Dia de Pagamento paga o salário da profissão', () => {
  const c = soCasas('pagamento')
  const p = comeca(c)
  const vez = p.vez
  const ganhou = (id: string | null) => jogador(gira(muda(p, vez, { profissao: id }), c).partida, vez).dinheiro - c.economia.dinheiroInicial
  expect(ganhou(null)).toBe(c.economia.pagamento.valor)
  expect(ganhou('p7')).toBe(700)
})

test('a vantagem mexe só no motivo e no lado certos', () => {
  const vantagem = (motivo: 'aposta' | 'mista', quando: 'ganha' | 'perde', fator: number) => ({ texto: '', motivo, quando, fator })
  const base = soCasas('aposta')
  const c = { ...base, profissoes: [{ ...base.profissoes[0]!, id: 'a', vantagem: vantagem('aposta', 'perde', 0.5) }, { ...base.profissoes[0]!, id: 'm', vantagem: vantagem('mista', 'ganha', 2) }] }
  const p = gira(comeca(c), c).partida
  const { seguro, arriscado } = c.economia.aposta
  const ve = (id: string) => opcoes(muda(p, p.vez, { profissao: id }), c).map((o) => o.valores)
  expect(ve('a')).toEqual([[seguro], [arriscado.ganha, -arriscado.perde / 2]])
  expect(ve('m')).toEqual([[seguro], [arriscado.ganha, -arriscado.perde]])
})

test('o azar de ofício só sai para quem tem a profissão', () => {
  const base = soCasas('sorte')
  const c: Conteudo = {
    ...base,
    economia: { ...base.economia, propria: 1 },
    situacoes: [...conteudo.situacoes, { ...conteudo.situacoes[0]!, id: 'azar', titulo: 'azar', profissoes: ['p3'] }],
  }
  const p = comeca(c)
  const saiu = (id: string | null) => gira(muda(p, p.vez, { profissao: id }), c).acontecimentos.find((a) => a.tipo === 'situacao')!.titulo
  expect(saiu('p3')).toBe('azar')
  expect(saiu('p4')).not.toBe('azar')
  expect(saiu(null)).not.toBe('azar')
})

test('a mesma situação própria não repete antes de o baralho rodar', () => {
  const base = soCasas('sorte')
  const c: Conteudo = { ...base, economia: { ...base.economia, propria: 1 }, situacoes: [...conteudo.situacoes, { ...conteudo.situacoes[0]!, id: 'azar', titulo: 'azar', profissoes: ['p3'] }] }
  let p = comeca(c)
  p = { ...p, jogadores: p.jogadores.map((j) => ({ ...j, profissao: 'p3' })) }
  const titulos: string[] = []
  for (let i = 0; i < 8; i++) {
    const r = gira(p, c)
    titulos.push(r.acontecimentos.find((a) => a.tipo === 'situacao')!.titulo)
    p = r.partida
  }
  expect(new Set(titulos.slice(0, 4)).size).toBe(4)
  expect(titulos.filter((t) => t === 'azar')).toHaveLength(2)
})
