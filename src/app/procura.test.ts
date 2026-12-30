import { createSocket } from 'node:dgram'
import { afterEach, expect, test } from 'vitest'
import { anuncia } from '../servidor/anuncio.ts'
import { procuraSalas } from './procura.ts'

const paradas: (() => void)[] = []
afterEach(() => paradas.splice(0).forEach((p) => p()))
const resumo = { sala: 's1', porta: 4000, nome: 'Noite', dono: 'Ana', quantos: 2, temSenha: true, comecou: false }
const PORTA = 45999

test('a sala anunciada aparece com o endereço, e some quando para de anunciar', async () => {
  const vistas: any[][] = []
  paradas.push(procuraSalas((l) => vistas.push(l), { porta: PORTA, some: 300 }))
  const para = anuncia(() => resumo, { porta: PORTA, cada: 100, destinos: ['127.0.0.1'] })
  await expect.poll(() => vistas.at(-1)).toMatchObject([{ nome: 'Noite', dono: 'Ana', quantos: 2, endereco: '127.0.0.1:4000' }])
  para()
  await expect.poll(() => vistas.at(-1), { timeout: 2000 }).toEqual([])
})
test('pacote estranho na rede é ignorado', async () => {
  const vistas: any[][] = []
  paradas.push(procuraSalas((l) => vistas.push(l), { porta: PORTA, some: 300 }))
  const s = createSocket('udp4')
  for (const lixo of ['oi', '{}', JSON.stringify({ jogo: 'divida', nome: 'x' })]) s.send(lixo, PORTA, '127.0.0.1')
  await new Promise((ok) => setTimeout(ok, 150))
  s.close()
  expect(vistas.flat()).toEqual([])
})
