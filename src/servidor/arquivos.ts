import { readFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, resolve, sep } from 'node:path'

const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}
// a tela do app se liga à sala de outra pessoa, em outro endereço
const POLITICA = "default-src 'self'; connect-src 'self' ws: wss:; img-src 'self' data:"

/** Entrega só o que está na pasta publicada. */
export async function entrega(req: IncomingMessage, res: ServerResponse, pasta: string) {
  try {
    const caminho = decodeURIComponent(req.url!.split('?')[0]!)
    const arquivo = resolve(pasta, `.${caminho === '/' ? '/index.html' : caminho}`)
    const tipo = TIPOS[extname(arquivo)]
    if (!arquivo.startsWith(pasta + sep) || !tipo) throw new Error('fora da pasta publicada')
    const corpo = await readFile(arquivo)
    res.writeHead(200, { 'content-type': tipo, 'content-security-policy': POLITICA, 'x-content-type-options': 'nosniff' }).end(corpo)
  } catch {
    res.writeHead(404).end()
  }
}
