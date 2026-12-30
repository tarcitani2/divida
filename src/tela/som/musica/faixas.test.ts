import { expect, test } from 'vitest'
import eventos from '../../../../conteudo/som/eventos.json' with { type: 'json' }
import type { Banda } from './banda.ts'
import { faixas } from './faixas.ts'
import { hz } from './partitura.ts'

/** Uma banda que só anota: instrumento, quando e o quê. */
const grava = (id: string, volta = 0, zona = 'centrao') => {
  const f = faixas[id]!
  const notas: { quem: string; t: number; resto: unknown[] }[] = []
  const banda = new Proxy({}, { get: (_, quem: string) => (t?: number, ...resto: unknown[]) => t !== undefined && notas.push({ quem, t, resto }) }) as Banda
  for (let i = 0; i < f.compassos; i++) f.toca(banda, { i, volta, t: i * f.colcheia * 4, e: f.colcheia, zona })
  return { notas, dura: f.compassos * f.colcheia * 4 }
}

test('lá é 440, e ré menor começa em ré', () => {
  expect(hz('A4')).toBeCloseTo(440)
  expect(hz('D5')).toBeCloseTo(587.33, 1)
})
test('toda faixa soa, e nenhuma nota cai fora dela', () => {
  for (const id of Object.keys(faixas)) {
    const { notas, dura } = grava(id)
    expect(notas.length, id).toBeGreaterThan(10)
    for (const { t } of notas) expect(t >= 0 && t < dura, `${id} em ${t}`).toBe(true)
  }
})
test('cada zona tem o seu som por cima da mesma base', () => {
  const de = (zona: string) => grava('mapa', 0, zona).notas.map((n) => `${n.quem}@${n.t.toFixed(3)}:${n.resto}`)
  const base = de('nenhuma')
  const zonas = ['centrao', 'praia', 'morro', 'roca'].map(de)
  for (const z of zonas) for (const n of base) expect(z).toContain(n)
  expect(new Set(zonas.map(String)).size).toBe(4)
})
test('a música do mapa descansa para não enjoar', () => {
  const tuba = (volta: number) => grava('mapa', volta, 'roca').notas.filter((n) => n.quem === 'tuba').length
  expect([tuba(7), tuba(8), tuba(9)].map(Boolean)).toEqual([true, false, false])
  expect(tuba(10)).toBeGreaterThan(0)
  expect(grava('mapa', 8, 'roca').notas.length).toBeGreaterThan(0)
})
test('toda faixa está no catálogo', () => {
  const ids = eventos.filter((e) => e.laco && e.canal === 'musica').map((e) => e.id)
  expect(Object.keys(faixas).sort()).toEqual(ids.sort())
})
