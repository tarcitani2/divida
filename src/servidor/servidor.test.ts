import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { WebSocket } from 'ws'
import type { Pedido } from '../contratos/mensagens.ts'
import { ligaServidor } from './servidor.ts'

const raiz = mkdtempSync(join(tmpdir(), 'divida-servidor-'))
let s: Awaited<ReturnType<typeof ligaServidor>>
const liga = () => ligaServidor({ raiz, dados: raiz, portas: { particular: 0, aberta: 0 } })
beforeAll(async () => {
  for (const pasta of ['conteudo', 'turma/pacote', 'turma/personagens.json']) cpSync(join(import.meta.dirname, '../..', pasta), join(raiz, pasta), { recursive: true })
  mkdirSync(join(raiz, 'dist/tela'), { recursive: true })
  writeFileSync(join(raiz, 'dist/tela/index.html'), 'jogo')
  writeFileSync(join(raiz, 'package.json'), '{"version":"9.9.9"}')
  s = await liga()
})
afterAll(() => {
  s.desliga()
  rmSync(raiz, { recursive: true, force: true })
})

// fetch arruma o caminho e o Host; aqui eles precisam chegar crus
const pega = (port: number, path: string, headers = {}) =>
  new Promise<{ status: number; corpo: string }>((ok, erro) => {
    request({ host: '127.0.0.1', port, path, headers }, (r) => {
      let corpo = ''
      r.on('data', (d) => (corpo += d)).on('end', () => ok({ status: r.statusCode!, corpo }))
    }).on('error', erro).end()
  })
const conecta = async (porta: number, opcoes: { origin?: string; headers?: Record<string, string> } = {}) => {
  const ws = new WebSocket(`ws://127.0.0.1:${porta}/ws`, opcoes)
  const fila: any[] = []
  let acorda = () => {}
  ws.on('message', (d) => { fila.push(JSON.parse(String(d))); acorda() })
  await new Promise((ok, erro) => ws.once('open', ok).once('error', erro))
  return {
    ws,
    pede: (p: Pedido) => ws.send(JSON.stringify(p)),
    async espera(serve: (m: any) => boolean) {
      for (;;) {
        const i = fila.findIndex(serve)
        if (i >= 0) return fila.splice(0, i + 1).at(-1)
        await new Promise<void>((ok) => (acorda = ok))
      }
    },
  }
}
const sala = (m: any) => m.tipo === 'sala'
const recusa = (m: any) => m.tipo === 'recusa'
const ola = (nome: string, senha = ''): Pedido => ({ tipo: 'ola', chave: `chave-comprida-${nome}`, apelido: nome, senha })

describe('porta particular', () => {
  test('entrega a tela e nada fora da pasta publicada', async () => {
    expect(await pega(s.porta, '/')).toEqual({ status: 200, corpo: 'jogo' })
    for (const fuga of ['/../../package.json', '/..%2f..%2fpackage.json', '/..%5c..%5cpackage.json', '/%00', '/%'])
      expect((await pega(s.porta, fuga)).status).toBe(404)
  })
  test('recusa endereço ou página que não seja deste PC', async () => {
    expect((await pega(s.porta, '/', { host: 'site-qualquer.com' })).status).toBe(403)
    await expect(conecta(s.porta, { origin: 'https://site-qualquer.com' })).rejects.toThrow()
  })
  test('quem entra por ela é o dono; mensagem inválida é ignorada', async () => {
    const c = await conecta(s.porta, { origin: `http://127.0.0.1:${s.porta}` })
    expect(await c.espera(() => true)).toMatchObject({ tipo: 'bem-vindo', versao: '9.9.9', dono: true })
    c.ws.send('isto não é json')
    c.ws.send('{"tipo":"roubar","valor":1000000}')
    c.pede({ tipo: 'comecar' }) // antes do ola, nada vale
    c.pede(ola('dono'))
    expect((await c.espera(sala)).pessoas).toMatchObject([{ apelido: 'dono', dono: true }])
    c.pede({ ...ola('dono'), apelido: 'Chefe' } as Pedido)
    expect((await c.espera(sala)).pessoas).toMatchObject([{ apelido: 'Chefe', dono: true }])
    c.ws.close()
  })
})

describe('sala aberta', () => {
  let dono: Awaited<ReturnType<typeof conecta>>
  let porta: number
  beforeAll(async () => {
    dono = await conecta(s.porta)
    dono.pede(ola('dono'))
    dono.pede({ tipo: 'abrir', nome: 'Noite', senha: 'queijo' })
    const { aberta } = await dono.espera((m) => sala(m) && m.aberta)
    expect(aberta).toMatchObject({ nome: 'Noite', temSenha: true, link: { estado: 'nao' } })
    porta = s.portaAberta()!
  })

  test('com a senha certa entra como convidado, sem poder de dono', async () => {
    const c = await conecta(porta)
    expect(await c.espera(() => true)).toMatchObject({ tipo: 'bem-vindo', dono: false, sala: 'Noite', temSenha: true })
    c.pede(ola('ana', 'queijo'))
    const m = await c.espera(sala)
    expect(m.pessoas.find((p: any) => p.id === m.eu)).toMatchObject({ apelido: 'ana', dono: false })
    expect(JSON.stringify(m)).not.toMatch(/queijo|chave/)
    c.pede({ tipo: 'fechar' })
    expect((await c.espera(recusa)).motivo).toContain('dono da sala')
    expect(s.portaAberta()).toBe(porta)
    c.ws.close()
  })
  test('os amigos só aparecem depois do código, e só para quem já entrou', async () => {
    const c = await conecta(porta)
    expect(JSON.stringify(await c.espera(() => true))).not.toMatch(/Juninho|personagens/)
    c.pede(ola('ana', 'queijo'))
    const antes = await c.espera((m) => m.tipo === 'elenco')
    expect(antes.turma).toBeNull()
    expect(JSON.stringify(antes)).not.toContain('Juninho')
    c.pede({ tipo: 'liberar' })
    expect((await c.espera(recusa)).motivo).toContain('dono da sala')
    dono.pede({ tipo: 'liberar' })
    for (const quem of [dono, c]) {
      const elenco = await quem.espera((m) => m.tipo === 'elenco' && m.turma)
      expect(elenco.personagens).toHaveLength(12)
      expect(elenco.personagens[1]).toMatchObject({ id: 'juninho', nome: 'Juninho' })
    }
    c.pede({ tipo: 'pegar', personagem: 'juninho' })
    await c.espera((m) => sala(m) && m.pessoas.some((p: any) => p.pegou.includes('juninho')))
    // repetir o código não desfaz a escolha de ninguém
    dono.pede({ tipo: 'liberar' })
    dono.pede({ tipo: 'olhar', personagem: 'suzu' })
    expect((await dono.espera((m) => sala(m) && m.pessoas.some((p: any) => p.olhando === 'suzu'))).pessoas.some((p: any) => p.pegou.includes('juninho'))).toBe(true)
    c.ws.close()
  })
  test('o PC lembra: ligado de novo, o jogo já abre com os amigos', async () => {
    const outro = await liga()
    const c = await conecta(outro.porta)
    c.pede(ola('dono'))
    expect((await c.espera((m) => m.tipo === 'elenco')).personagens[0].id).toBe('gustavo')
    c.ws.close()
    outro.desliga()
  })
  test('cinco senhas erradas bloqueiam a origem, até com a senha certa; outra origem entra', async () => {
    const pelo = (ip: string) => ({ headers: { 'cf-connecting-ip': ip } })
    const mau = await conecta(porta, pelo('10.0.0.1'))
    for (let i = 0; i < 5; i++) {
      mau.pede(ola('mau', 'errada'))
      expect((await mau.espera(recusa)).motivo).toContain('Senha errada')
    }
    mau.pede(ola('mau', 'queijo'))
    expect((await mau.espera(recusa)).motivo).toContain('um minuto')
    const bom = await conecta(porta, pelo('10.0.0.2'))
    bom.pede(ola('bom', 'queijo'))
    expect((await bom.espera(sala)).momento).toBe('escolha')
    mau.ws.close()
    bom.ws.close()
  })
  test('página de outro site não conecta; a do app de outra pessoa conecta', async () => {
    await expect(conecta(porta, { origin: 'https://site-qualquer.com' })).rejects.toThrow()
    ;(await conecta(porta, { origin: 'http://127.0.0.1:45870' })).ws.close()
    ;(await conecta(porta, { origin: `http://127.0.0.1:${porta}` })).ws.close()
  })
  test('link da internet exige senha', async () => {
    dono.pede({ tipo: 'abrir', nome: 'Noite', senha: '' })
    await dono.espera((m) => sala(m) && m.aberta && !m.aberta.temSenha)
    dono.pede({ tipo: 'link' })
    expect((await dono.espera(recusa)).motivo).toContain('senha')
  })
  test('fechar a sala desliga os convidados e a porta', async () => {
    const c = await conecta(s.portaAberta()!)
    c.pede(ola('ana'))
    await c.espera(sala)
    const codigo = new Promise((ok) => c.ws.once('close', ok))
    dono.pede({ tipo: 'fechar' })
    expect(await codigo).toBe(4003)
    await dono.espera((m) => sala(m) && !m.aberta)
    expect(s.portaAberta()).toBeNull()
    dono.ws.close()
  })
})
