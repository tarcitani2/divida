import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, resolve, sep } from 'node:path'
import { WebSocketServer } from 'ws'
import { Pedido, PROTOCOLO, type Aviso } from '../contratos/mensagens.ts'
import { leConteudo } from './conteudo.ts'
import { abreGuarda } from './guarda.ts'
import { criaSala, type Tela } from './sala.ts'

const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
}
// sem isto, um site aberto no navegador poderia mexer na partida
const DESTE_PC = ['127.0.0.1', 'localhost']
const deCasa = (url: string) => URL.canParse(url) && DESTE_PC.includes(new URL(url).hostname)
const permitido = (req: IncomingMessage) =>
  deCasa(`http://${req.headers.host}`) && (!req.headers.origin || deCasa(req.headers.origin))

/** Liga o jogo neste PC. Com `porta` 0, o Windows escolhe uma livre. */
export async function ligaServidor({ raiz, partidas, porta }: { raiz: string; partidas: string; porta: number }) {
  const conteudo = leConteudo(raiz)
  const guarda = abreGuarda(partidas, conteudo)
  const { version } = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')) as { version: string }
  const sala = criaSala(conteudo, guarda)
  const http = createServer((req, res) => void entrega(req, res, join(raiz, 'dist', 'tela')))
  const ws = new WebSocketServer({ server: http, path: '/ws', maxPayload: 4096, verifyClient: ({ req }: { req: IncomingMessage }) => permitido(req) })

  ws.on('connection', (con) => {
    const tela: Tela = { avisa: (a: Aviso) => con.send(JSON.stringify(a)) }
    tela.avisa({ tipo: 'bem-vindo', protocolo: PROTOCOLO, versao: version, mapa: conteudo.mapa, personagens: conteudo.personagens, alerta: guarda.alerta })
    sala.entra(tela)
    con.on('message', (dados) => {
      const pedido = lePedido(String(dados))
      if (pedido) sala.recebe(tela, pedido)
    })
    con.on('error', (erro) => console.error(`Conexão com problema: ${erro.message}`))
    con.on('close', () => sala.sai(tela))
  })

  await new Promise<void>((ok, erro) => http.once('error', erro).listen(porta, '127.0.0.1', ok))
  return {
    porta: (http.address() as AddressInfo).port,
    desliga() {
      ws.clients.forEach((c) => c.terminate())
      http.close()
    },
  }
}

function lePedido(texto: string): Pedido | null {
  try {
    return Pedido.parse(JSON.parse(texto))
  } catch {
    console.error('Mensagem inválida ignorada.')
    return null
  }
}

async function entrega(req: IncomingMessage, res: ServerResponse, pasta: string) {
  if (!permitido(req)) return void res.writeHead(403).end()
  try {
    const caminho = decodeURIComponent(req.url!.split('?')[0]!)
    const arquivo = resolve(pasta, `.${caminho === '/' ? '/index.html' : caminho}`)
    const tipo = TIPOS[extname(arquivo)]
    if (!arquivo.startsWith(pasta + sep) || !tipo) throw new Error('fora da pasta publicada')
    const corpo = await readFile(arquivo)
    res.writeHead(200, { 'content-type': tipo, 'content-security-policy': "default-src 'self'", 'x-content-type-options': 'nosniff' }).end(corpo)
  } catch {
    res.writeHead(404).end()
  }
}
