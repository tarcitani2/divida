import { Aviso, FECHOU, PROTOCOLO, type Pedido } from '../../contratos/mensagens.ts'

export type BemVindo = Extract<Aviso, { tipo: 'bem-vindo' }>
type Elenco = Extract<Aviso, { tipo: 'elenco' }>
export type Plateia = Extract<Aviso, { tipo: 'plateia' }>
export type Minigame = Extract<Aviso, { tipo: 'minigame' }>
type Repertorio = Extract<Aviso, { tipo: 'repertorio' }>
export type Sala = Extract<Aviso, { tipo: 'sala' }>

interface Ouvinte {
  aoEntrar(b: BemVindo): void
  aoEscalar(e: Elenco): void
  aoMudar(s: Sala): void
  aoGritar(p: Plateia): void
  aoEmbalar(v: number): void
  aoBrincar(m: Minigame): void
  aoListar(r: Repertorio): void
  aoRecado(texto: string): void
  /** acabou de vez: não adianta tentar de novo */
  aoEncerrar(motivo: string): void
}

const ESPERA = 1500
const MOTIVOS: Record<number, string> = {
  [FECHOU.outraJanela]: 'O jogo foi aberto em outra janela.',
  [FECHOU.tirado]: 'O dono tirou você da sala.',
  [FECHOU.salaFechada]: 'O dono fechou a sala.',
}

/** Mantém a conexão com uma sala e tenta de novo se cair. */
export function conecta(url: string, ouvinte: Ouvinte) {
  let ws: WebSocket
  let abriu = false
  let fechada = false
  const encerra = (motivo: string) => {
    fechada = true
    ws.close()
    ouvinte.aoEncerrar(motivo)
  }
  const abre = () => {
    if (fechada) return
    ws = new WebSocket(url)
    ws.onmessage = ({ data }) => {
      if (fechada) return
      const m = JSON.parse(data)
      // antes de conferir o resto: outra versão pode ter outro formato
      if (m.tipo === 'bem-vindo' && m.protocolo !== PROTOCOLO) return encerra(`Essa sala usa outra versão do jogo (${m.versao}).`)
      const a = Aviso.parse(m)
      if (a.tipo === 'recusa') ouvinte.aoRecado(a.motivo)
      else if (a.tipo === 'sala') ouvinte.aoMudar(a)
      else if (a.tipo === 'plateia') ouvinte.aoGritar(a)
      else if (a.tipo === 'minigame') ouvinte.aoBrincar(a)
      else if (a.tipo === 'embalo') ouvinte.aoEmbalar(a.v)
      else if (a.tipo === 'elenco') ouvinte.aoEscalar(a)
      else if (a.tipo === 'repertorio') ouvinte.aoListar(a)
      else {
        abriu = true
        ouvinte.aoEntrar(a)
      }
    }
    ws.onclose = ({ code }) => {
      if (fechada) return
      const motivo = MOTIVOS[code]
      if (motivo) return encerra(motivo)
      if (!abriu) return encerra('Não achei essa sala. Confira o código, e se ela ainda está aberta.')
      ouvinte.aoRecado('A conexão caiu. Tentando de novo…')
      setTimeout(abre, ESPERA)
    }
  }
  abre()
  return {
    pede(p: Pedido) {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(p))
    },
    fecha() {
      fechada = true
      ws.close()
    },
  }
}
