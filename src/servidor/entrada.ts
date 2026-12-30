import { createHash } from 'node:crypto'
import type { IncomingMessage, Server } from 'node:http'
import { WebSocketServer, type WebSocket } from 'ws'
import { FECHOU, Pedido, type Aviso } from '../contratos/mensagens.ts'
import type { Tela } from './pessoa.ts'
import type { criaSala } from './sala.ts'
import type { criaTentativas } from './tentativas.ts'

const MAXIMO = 40
const POR_ORIGEM = 16
const POR_SEGUNDO = 30
const PULSO = 15_000

const DESTE_PC = ['127.0.0.1', 'localhost']
const casa = (url: string | undefined) => (url && URL.canParse(url) ? new URL(url) : null)
export const deCasa = (url: string) => DESTE_PC.includes(casa(url)?.hostname ?? '')

/** Quem está do outro lado. Pelo túnel, a conexão vem deste PC e a origem de verdade está no cabeçalho. */
const origemDe = (req: IncomingMessage) => {
  const ip = req.socket.remoteAddress ?? ''
  const doTunel = req.headers['cf-connecting-ip']
  return ip.endsWith('127.0.0.1') && typeof doTunel === 'string' ? doTunel : ip
}

interface Porta {
  sala: ReturnType<typeof criaSala>
  tentativas: ReturnType<typeof criaTentativas>
  /** pela porta particular, entra o dono e não há senha */
  dono: boolean
  senha(): string
  boasVindas(): Aviso
  /** nomes e rostos: só para quem já entrou */
  elenco(): Aviso
  /** pedidos que mexem na rede, não na sala. Devolve o motivo se recusar. */
  daRede(p: Pedido, recusa: (motivo: string) => void): string | void | false
}

/** Recebe conexões numa das portas e entrega à sala quem se apresentou direito. */
export function recebeConexoes(http: Server, porta: Porta) {
  const porOrigem = new Map<string, number>()
  const vivas = new WeakSet<WebSocket>()
  const permitida = (req: IncomingMessage) => {
    const { host, origin } = req.headers
    // um site qualquer, aberto no navegador, não pode mexer na partida
    if (origin && !deCasa(origin) && casa(origin)?.host !== host) return false
    if (porta.dono) return deCasa(`http://${host}`)
    return wss.clients.size < MAXIMO && (porOrigem.get(origemDe(req)) ?? 0) < POR_ORIGEM
  }
  const wss = new WebSocketServer({
    server: http,
    path: '/ws',
    maxPayload: 4096,
    verifyClient: ({ req }: { req: IncomingMessage }) => permitida(req),
  })

  wss.on('connection', (con, req) => {
    const origem = origemDe(req)
    porOrigem.set(origem, (porOrigem.get(origem) ?? 0) + 1)
    vivas.add(con)
    const tela: Tela = {
      avisa: (a) => con.send(JSON.stringify(a)),
      fecha: (motivo) => con.close(FECHOU[motivo]),
    }
    let lugar: ReturnType<Porta['sala']['entra']> | undefined
    let segundo = 0
    let quantas = 0
    tela.avisa(porta.boasVindas())

    const apresenta = ({ chave, apelido, senha }: Extract<Pedido, { tipo: 'ola' }>) => {
      const agora = Date.now()
      if (!porta.dono) {
        if (porta.tentativas.bloqueada(origem, agora)) return 'Muitas senhas erradas. Espere um minuto.'
        if (senha !== porta.senha()) {
          porta.tentativas.errou(origem, agora)
          return 'Senha errada.'
        }
        porta.tentativas.acertou(origem)
      }
      tela.avisa(porta.elenco())
      // a chave só existe no aparelho da pessoa; aqui fica embaralhada
      lugar = porta.sala.entra(tela, { chave: createHash('sha256').update(chave).digest('hex'), apelido, dono: porta.dono })
    }

    con.on('message', (dados) => {
      const agora = Math.floor(Date.now() / 1000)
      if (agora !== segundo) [segundo, quantas] = [agora, 0]
      if (++quantas > POR_SEGUNDO) return
      const pedido = lePedido(String(dados))
      if (!pedido) return
      if (pedido.tipo === 'ola') {
        const motivo = lugar ? lugar.renomeia(pedido.apelido) : apresenta(pedido)
        if (motivo) tela.avisa({ tipo: 'recusa', motivo })
        return
      }
      if (!lugar) return
      const recusa = (motivo: string) => tela.avisa({ tipo: 'recusa', motivo })
      const daRede = porta.dono && porta.daRede(pedido, recusa)
      if (daRede) recusa(daRede)
      else if (daRede === false) lugar.recebe(pedido)
    })
    con.on('pong', () => vivas.add(con))
    con.on('error', (erro) => console.error(`Conexão com problema: ${erro.message}`))
    con.on('close', () => {
      porOrigem.set(origem, porOrigem.get(origem)! - 1)
      if (!porOrigem.get(origem)) porOrigem.delete(origem)
      lugar?.sai()
    })
  })

  // celular sem sinal não se despede: quem não responde a dois pulsos caiu
  const pulso = setInterval(() => {
    for (const con of wss.clients) {
      if (!vivas.has(con)) con.terminate()
      vivas.delete(con)
      con.ping()
    }
  }, PULSO)
  return () => {
    clearInterval(pulso)
    wss.close()
    // tempo para o aviso de fechamento chegar antes de cortar
    setTimeout(() => wss.clients.forEach((c) => c.terminate()), 500).unref()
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
