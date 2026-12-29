import { mkdtempSync, writeFileSync, mkdirSync, cpSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { WebSocket } from 'ws'
import { ligaServidor } from './servidor.ts'

const raiz = mkdtempSync(join(tmpdir(), 'divida-servidor-'))
let s: Awaited<ReturnType<typeof ligaServidor>>
beforeAll(async () => {
  cpSync(join(import.meta.dirname, '../../conteudo'), join(raiz, 'conteudo'), { recursive: true })
  mkdirSync(join(raiz, 'dist/tela'), { recursive: true })
  writeFileSync(join(raiz, 'dist/tela/index.html'), 'jogo')
  writeFileSync(join(raiz, 'package.json'), '{"version":"9.9.9"}')
  s = await ligaServidor({ raiz, partidas: join(raiz, 'partidas'), porta: 0 })
})
afterAll(() => s.desliga())

// fetch arruma o caminho e o Host; aqui eles precisam chegar crus
const pega = (path: string, headers = {}) =>
  new Promise<{ status: number; corpo: string }>((ok, erro) => {
    request({ host: '127.0.0.1', port: s.porta, path, headers }, (r) => {
      let corpo = ''
      r.on('data', (d) => (corpo += d)).on('end', () => ok({ status: r.statusCode!, corpo }))
    }).on('error', erro).end()
  })
const conecta = (origin?: string) =>
  new Promise<{ ws: WebSocket; primeira: any }>((ok, erro) => {
    const ws = new WebSocket(`ws://127.0.0.1:${s.porta}/ws`, { origin })
    ws.once('message', (d) => ok({ ws, primeira: JSON.parse(String(d)) })).once('error', erro)
  })

test('entrega a tela e nada fora da pasta publicada', async () => {
  expect(await pega('/')).toEqual({ status: 200, corpo: 'jogo' })
  for (const fuga of ['/../../package.json', '/..%2f..%2fpackage.json', '/..%5c..%5cpackage.json', '/%00', '/%'])
    expect((await pega(fuga)).status).toBe(404)
})
test('recusa endereço que não seja deste PC', async () => {
  expect((await pega('/', { host: 'site-qualquer.com' })).status).toBe(403)
})
test('a conexão recebe versão, mapa e personagens', async () => {
  const { ws, primeira } = await conecta(`http://127.0.0.1:${s.porta}`)
  expect(primeira).toMatchObject({ tipo: 'bem-vindo', versao: '9.9.9', protocolo: 1 })
  ws.close()
})
test('página de outro site não consegue conectar', async () => {
  await expect(conecta('https://site-qualquer.com')).rejects.toThrow()
})
test('mensagem inválida é ignorada e a conexão continua', async () => {
  const { ws } = await conecta()
  ws.send('isto não é json')
  ws.send('{"tipo":"roubar","valor":1000000}')
  const resposta = new Promise<any>((ok) => ws.on('message', (d) => { const m = JSON.parse(String(d)); if (m.escolhas?.length) ok(m) }))
  ws.send('{"tipo":"pegar","personagem":"azul"}')
  expect((await resposta).escolhas).toEqual([{ personagem: 'azul', minha: true }])
  ws.close()
})
