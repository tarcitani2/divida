import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { Aviso } from '../contratos/mensagens.ts'
import { conteudo } from '../regras/apoio-teste.ts'
import { criaRodada } from './rodada.ts'

type M = Extract<Aviso, { tipo: 'minigame' }>
beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })
const abre = () => {
  const avisos: M[] = []
  const acabou = vi.fn()
  const r = criaRodada(conteudo.economia.minigame, (a) => avisos.push(structuredClone(a)), acabou)
  return { avisos, acabou, r, ultimo: () => avisos.at(-1)! }
}

test('explica, joga e premia, nesta ordem', () => {
  const { r, avisos, acabou, ultimo } = abre()
  r.comeca('onibus', () => ['azul', 'verde'], 4000)
  expect(ultimo()).toMatchObject({ fase: 'explica', faltam: 4000, premios: null, qual: 'onibus', vista: null })
  vi.advanceTimersByTime(4200)
  expect(ultimo().fase).toBe('joga')
  r.gesto('azul', 'aperta')
  vi.advanceTimersByTime(1000)
  expect(ultimo().vista).toMatchObject({ corredores: [{ id: 'azul', corre: true }, { id: 'verde', corre: false }] })
  vi.advanceTimersByTime(20_000)
  expect(ultimo().fase).toBe('acabou')
  expect(Object.keys(ultimo().premios!)).toEqual(expect.arrayContaining(['azul', 'verde']))
  expect(acabou).toHaveBeenCalledExactlyOnceWith(ultimo().premios)
  const quantos = avisos.length
  vi.advanceTimersByTime(5000)
  expect(avisos).toHaveLength(quantos)
})
test('gesto antes da largada não vale, e parar cala tudo', () => {
  const { r, avisos, acabou, ultimo } = abre()
  r.comeca('onibus', () => ['azul', 'verde'], 1000)
  r.gesto('azul', 'aperta')
  vi.advanceTimersByTime(1200)
  expect(ultimo().vista).toMatchObject({ corredores: [{ corre: false }, { corre: false }] })
  r.para()
  const quantos = avisos.length
  vi.advanceTimersByTime(60_000)
  expect(avisos).toHaveLength(quantos)
  expect(acabou).not.toHaveBeenCalled()
})
