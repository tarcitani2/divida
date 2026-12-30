import { expect, test } from 'vitest'
import { conteudo, soCasas } from '../apoio-teste.ts'
import { aplica, criaPartida } from '../partida.ts'
import { batata } from './batata.ts'
import { minigames, qualMinigame } from './index.ts'
import { porLugar } from './minigame.ts'
import { onibus } from './onibus.ts'
import { racha } from './racha.ts'

const { minigame } = conteudo.economia
const meio = () => 0.5
const quatro = ['a', 'b', 'c', 'd']
const roda = (segundos: number, faz: (dt: number) => void) => { for (let t = 0; t < segundos; t += 0.05) faz(0.05) }

test('batata: passa para o vizinho e trava quem aperta antes da hora', () => {
  const e = batata.cria(quatro, () => 0)
  expect(batata.mostra(e)).toMatchObject({ dono: 'a', travados: [] })
  batata.gesto(e, 'b', 'aperta')
  roda(0.5, (dt) => batata.passa(e, dt, meio))
  batata.gesto(e, 'a', 'aperta')
  expect(batata.mostra(e)).toMatchObject({ dono: 'b', travados: ['b'] })
  roda(0.4, (dt) => batata.passa(e, dt, meio))
  batata.gesto(e, 'b', 'aperta')
  expect(batata.mostra(e).dono).toBe('b')
  roda(0.6, (dt) => batata.passa(e, dt, meio))
  batata.gesto(e, 'b', 'aperta')
  expect(batata.mostra(e).dono).toBe('c')
})
test('batata: três estouram, o último a estourar fica melhor, e quem sobra ganha', () => {
  const e = batata.cria([...quatro, 'e'], () => 0)
  roda(60, (dt) => batata.passa(e, dt, meio))
  expect(batata.acabou(e)).toBe(true)
  const p = batata.premios(e, minigame, meio)
  expect(p).toEqual(porLugar([['d', 'e'], ['c'], ['b'], ['a']], minigame))
})
test('empatados dividem os prêmios dos lugares que ocupam: mesa cheia não faz chover dinheiro', () => {
  const valores = { ...minigame, premios: [500, 300, 150], castigo: -150 }
  expect(porLugar([['a'], ['b'], ['c'], ['d']], valores)).toEqual({ a: 500, b: 300, c: 150, d: -150 })
  expect(porLugar([['a', 'b'], ['c'], ['d']], valores)).toEqual({ a: 400, b: 400, c: 150, d: -150 })
  const cheia = porLugar([['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'], ['j'], ['k'], ['l']], valores)
  expect(cheia).toMatchObject({ a: 110, i: 110, j: 0, l: -150 })
  expect(porLugar([['a', 'b']], valores)).toEqual({ a: 400, b: 400 })
})
test('ônibus: segurar sem parar derruba; dosar o fôlego chega antes', () => {
  const e = onibus.cria(['afobado', 'esperto', 'parado'], meio)
  onibus.gesto(e, 'afobado', 'aperta')
  const ver = (id: string) => onibus.mostra(e).corredores.find((c) => c.id === id)!
  let caiu = false
  roda(20, (dt) => {
    onibus.gesto(e, 'esperto', ver('esperto').folego < 0.8 ? 'aperta' : 'solta')
    onibus.passa(e, dt, meio)
    caiu ||= ver('afobado').caido
  })
  expect(caiu).toBe(true)
  expect(ver('esperto').chegou).toBe(true)
  const p = onibus.premios(e, minigame, meio)
  expect(p.esperto).toBe(minigame.premios[0])
  expect(p.parado).toBe(minigame.castigo)
})
test('racha a conta: se todo mundo foge, todo mundo paga', () => {
  const e = racha.cria(quatro, meio)
  for (const id of quatro) racha.gesto(e, id, 'fugir')
  racha.passa(e, 0.1, meio)
  expect(racha.acabou(e)).toBe(true)
  expect(new Set(Object.values(racha.premios(e, minigame, meio)))).toEqual(new Set([minigame.conta.todos]))
})
test('racha a conta: o garçom pega um fujão, e a escolha fica em segredo até o fim', () => {
  const e = racha.cria(quatro, meio)
  racha.gesto(e, 'a', 'pagar')
  racha.gesto(e, 'a', 'fugir') // não dá para mudar de ideia
  racha.gesto(e, 'b', 'fugir')
  racha.gesto(e, 'c', 'fugir')
  expect(racha.mostra(e)).toMatchObject({ prontos: ['a', 'b', 'c'], revelado: null })
  roda(20, (dt) => racha.passa(e, dt, () => 0)) // d não escolheu: paga
  const { conta } = minigame
  expect(racha.premios(e, minigame, meio)).toEqual({ a: conta.maioriaPagou, b: conta.pego, c: conta.escapou, d: conta.maioriaPagou })
  expect(racha.mostra(e).revelado).toEqual({ a: 'pagou', b: 'pego', c: 'fugiu', d: 'pagou' })
})
test('todos terminam sozinhos em menos de 30 segundos, com 2 ou com 12', () => {
  for (const jogo of Object.values(minigames))
    for (const quantos of [2, 12]) {
      const quem = Array.from({ length: quantos }, (_, i) => `j${i}`)
      const e = jogo.cria(quem, Math.random)
      roda(30, (dt) => jogo.passa(e, dt, Math.random))
      expect(jogo.acabou(e), jogo.id).toBe(true)
      expect(Object.keys(jogo.premios(e, minigame, Math.random)).sort()).toEqual([...quem].sort())
    }
})
test('tela dividida nunca pega jogo de escolha secreta', () => {
  for (let n = 0; n < 12; n++) expect(minigames[qualMinigame(n, true)]!.segredo).toBe(false)
  expect(new Set([0, 1, 2].map((n) => qualMinigame(n, false))).size).toBe(3)
})
test('a casa espera a mesa jogar, e os prêmios passam a vez', () => {
  const c = soCasas('minigame')
  const r = criaPartida(c.personagens.slice(0, 3).map((x) => x.id), 3, c)
  if (!r.ok) throw new Error(r.motivo)
  const vez = r.partida.vez
  const parou = aplica(r.partida, { tipo: 'girar' }, c, r.partida.ordem)
  if (!parou.ok) throw new Error(parou.motivo)
  expect(parou.partida).toMatchObject({ vez, etapa: { tipo: 'minigame' } })
  expect(aplica(parou.partida, { tipo: 'girar' }, c, r.partida.ordem).ok).toBe(false)
  const fim = aplica(parou.partida, { tipo: 'premiar', premios: { [vez]: 500, intruso: 900 } }, c, r.partida.ordem)
  if (!fim.ok) throw new Error(fim.motivo)
  expect(fim.partida.vez).not.toBe(vez)
  expect(fim.partida.jogadores.find((j) => j.id === vez)!.dinheiro).toBe(c.economia.dinheiroInicial + 500)
  expect(aplica(r.partida, { tipo: 'premiar', premios: {} }, c, r.partida.ordem).ok).toBe(false)
})
