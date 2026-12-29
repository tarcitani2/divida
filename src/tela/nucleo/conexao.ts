import { Aviso, PROTOCOLO, type Pedido } from '../../contratos/mensagens.ts'

export type BemVindo = Extract<Aviso, { tipo: 'bem-vindo' }>
export type Sala = Extract<Aviso, { tipo: 'sala' }>

interface Ouvinte {
  aoEntrar(b: BemVindo): void
  aoMudar(s: Sala): void
  aoRecado(texto: string): void
}

const ESPERA = 1500

/** Mantém a conexão com o servidor e tenta de novo se cair. */
export function conecta(ouvinte: Ouvinte) {
  let ws: WebSocket
  const abre = () => {
    ws = new WebSocket(new URL('ws', location.href.replace(/^http/, 'ws')))
    ws.onmessage = ({ data }) => {
      const a = Aviso.parse(JSON.parse(data))
      if (a.tipo === 'recusa') ouvinte.aoRecado(a.motivo)
      else if (a.tipo === 'sala') ouvinte.aoMudar(a)
      else if (a.protocolo !== PROTOCOLO) ouvinte.aoRecado('Esta página é de outra versão do jogo. Recarregue.')
      else ouvinte.aoEntrar(a)
    }
    ws.onclose = () => {
      ouvinte.aoRecado('A conexão caiu. Tentando de novo…')
      setTimeout(abre, ESPERA)
    }
  }
  abre()
  return (p: Pedido) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(p))
  }
}
