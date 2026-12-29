import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, expect, test } from 'vitest'
import { criaPartida } from '../regras/partida.ts'
import { leConteudo } from './conteudo.ts'
import { abreGuarda } from './guarda.ts'

const conteudo = leConteudo(join(import.meta.dirname, '../..'))
const r = criaPartida(['azul', 'verde'], 1, conteudo)
if (!r.ok) throw new Error(r.motivo)
const { partida } = r
let pasta: string
beforeEach(() => { pasta = mkdtempSync(join(tmpdir(), 'divida-')) })

test('sem partida salva, começa vazio e sem alerta', () => {
  expect(abreGuarda(join(pasta, 'nova'), conteudo)).toMatchObject({ salva: null, alerta: null })
})
test('o que foi gravado volta igual', () => {
  abreGuarda(pasta, conteudo).grava(partida)
  expect(abreGuarda(pasta, conteudo).salva).toEqual(partida)
})
test.each([
  ['formato desconhecido', JSON.stringify({ formato: 99, partida: {} })],
  ['arquivo pela metade', '{"formato":1,"par'],
  ['casa que não existe mais no mapa', JSON.stringify({ formato: 1, partida: { ...partida, jogadores: partida.jogadores.map((j) => ({ ...j, posicao: { trecho: 'sumiu', casa: 0 } })) } })],
])('%s: avisa e guarda o arquivo, sem apagar', (_, texto) => {
  writeFileSync(join(pasta, 'partida.json'), texto)
  const g = abreGuarda(pasta, conteudo)
  expect(g.salva).toBeNull()
  expect(g.alerta).toContain('não consegue abrir')
  g.grava(partida)
  const guardado = readdirSync(pasta).find((a) => a.startsWith('partida-nao-lida'))!
  expect(readFileSync(join(pasta, guardado), 'utf8')).toBe(texto)
})
