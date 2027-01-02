import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { patrimonio } from '../regras/dinheiro.ts'
import { ensaia } from '../regras/ensaio.ts'
import { criaPartida } from '../regras/partida.ts'
import { joga } from '../regras/simulacao.ts'
import { leConteudo, preparaInternas } from './conteudo.ts'

const RAIZ = join(import.meta.dirname, '../..')
const c = leConteudo(RAIZ)

test('são 40 situações gerais ou mais, todas com pelo menos três textos', () => {
  const gerais = c.situacoes.filter((s) => !s.profissoes.length)
  expect(gerais.length).toBeGreaterThanOrEqual(40)
  expect(gerais.filter((s) => s.versoes.length < 3).map((s) => s.id)).toEqual([])
})
test('o que cai na cabeça não tapa o rosto de quem está em cena', () => {
  const pecas = JSON.parse(readFileSync(join(RAIZ, 'arte/catalogo.json'), 'utf8')) as { id: string; tamanho: [number, number]; ancora: [number, number] }[]
  const tapam = c.situacoes.filter((s) =>
    s.cena.objetos.some((o) => {
      if (!['cai-do-alto', 'persegue-ator'].includes(o.movimento ?? '') || (o.y ?? 404) > 300 || Math.abs((o.x ?? 200) - s.cena.ator.x) > 60) return false
      const { tamanho, ancora } = pecas.find((p) => p.id === o.peca)!
      // a cabeça começa perto de 211; o rosto, de 245. No chuveiro, o que passa disso são os pingos
      return o.peca !== 'chuveiro' && (o.y ?? 404) + tamanho[1] * o.escala * (1 - ancora[1]) > 250
    }),
  )
  expect(tapam.map((s) => s.id)).toEqual([])
})
test('toda profissão tem o seu azar, e só prejuízo', () => {
  for (const p of c.profissoes) {
    const dela = c.situacoes.filter((s) => s.profissoes.includes(p.id))
    expect(dela.length, p.id).toBeGreaterThan(0)
    for (const s of dela) if (s.tipo === 'sorte') expect(s.versoes.every((v) => v.dinheiro < 0), s.id).toBe(true)
  }
})
test('a casa de Sorte é justa na média', () => {
  const valores = c.situacoes.flatMap((s) => (s.tipo === 'sorte' && !s.profissoes.length ? s.versoes.map((v) => v.dinheiro) : []))
  expect(Math.abs(valores.reduce((a, b) => a + b, 0) / valores.length)).toBeLessThan(60)
})
test('piada interna usa o mesmo molde, e a errada é recusada', () => {
  const molde = { id: 'nossa', tipo: 'sorte', titulo: 'Nossa', fala: 'Só a gente entende.', efeito: { dinheiro: 10 }, montagem: { cenario: 'sala', objetos: [], ator: { antes: 'parado', susto: 'cima' } } }
  expect(preparaInternas(RAIZ, [molde])).toMatchObject([{ id: 'nossa', interna: true, versoes: [{ titulo: 'Nossa' }] }])
  expect(() => preparaInternas(RAIZ, [{ ...molde, montagem: { ...molde.montagem, cenario: 'lua' } }])).toThrow('lua')
})
test('com os valores de verdade: a dívida aparece, ninguém domina e quem está mal ainda vence', () => {
  let [devem, viradas] = [0, 0]
  const oficio = new Map<string, { soma: number; vezes: number }>()
  for (let i = 0; i < 400; i++) {
    const { partida, viradaDoUltimo } = joga(4, i, c)
    const contas = partida.jogadores.map(patrimonio)
    const media = contas.reduce((a, b) => a + b, 0) / 4
    viradas += Number(viradaDoUltimo) / 400
    partida.jogadores.forEach((j, k) => {
      devem += Number(j.divida > 0) / 1600
      const o = oficio.get(j.profissao!) ?? { soma: 0, vezes: 0 }
      oficio.set(j.profissao!, { soma: o.soma + contas[k]! / media, vezes: o.vezes + 1 })
    })
  }
  expect(devem).toBeGreaterThan(0.15)
  expect(devem).toBeLessThan(0.45)
  expect(viradas).toBeGreaterThan(0.1) // o justo seria 0,25
  for (const [id, { soma, vezes }] of oficio) expect(soma / vezes, id).toBeLessThan(1.5)
})
test('o modo teste encena toda situação, em todos os textos, e toda profissão', () => {
  const nova = criaPartida(['azul', 'verde'], 1, c)
  if (!nova.ok) throw new Error(nova.motivo)
  for (const { id, versoes } of c.situacoes) for (const versao of versoes.keys()) expect(ensaia(nova.partida, { tipo: 'situacao', id, versao }, c).ok, id).toBe(true)
  for (const { id } of c.profissoes) expect(ensaia(nova.partida, { tipo: 'profissao', id }, c).ok, id).toBe(true)
})
