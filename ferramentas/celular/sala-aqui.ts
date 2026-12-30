// A sala do jogo rodando na própria página, no lugar do servidor.
import conteudo, { turma } from 'virtual:conteudo'
import { FECHOU, PROTOCOLO, Pedido, type Aviso } from '../../src/contratos/mensagens.ts'
import { criaAmigos } from '../../src/servidor/amigos.ts'
import { criaSala } from '../../src/servidor/sala.ts'
import { grava, le } from '../../src/tela/nucleo/memoria.ts'

const NOME = `partida-${__VERSAO__}`
const salva = le(NOME)
const sala = criaSala(conteudo, { salva: salva && JSON.parse(salva), alerta: null, grava: (s) => grava(NOME, JSON.stringify(s)) })
const SO_NO_APP = ['abrir', 'link', 'fechar']

const MARCA = 'amigos-liberados'
const { elenco, libera } = criaAmigos(conteudo, turma, le(MARCA) === 'sim')

/** Fala como o WebSocket, mas quem responde está aqui mesmo. */
class Soquete {
  static OPEN = 1
  readyState = 0
  onmessage?: (e: { data: string }) => void
  onclose?: (e: { code: number }) => void
  lugar?: ReturnType<typeof sala.entra>
  constructor() {
    setTimeout(() => {
      this.readyState = 1
      this.avisa({ tipo: 'bem-vindo', protocolo: PROTOCOLO, versao: __VERSAO__, dono: true, sala: null, temSenha: false, mapa: conteudo.mapa, profissoes: conteudo.profissoes.map(({ cena: _, ...p }) => p), alerta: null })
    })
  }
  avisa = (a: Aviso) => {
    const data = JSON.stringify(a)
    setTimeout(() => this.readyState === 1 && this.onmessage?.({ data }))
  }
  send(texto: string) {
    const p = Pedido.parse(JSON.parse(texto))
    if (p.tipo === 'ola') {
      if (this.lugar) return this.lugar.renomeia(p.apelido)
      this.avisa(elenco())
      const fecha = (motivo: keyof typeof FECHOU) => {
        this.readyState = 3
        this.onclose?.({ code: FECHOU[motivo] })
      }
      this.lugar = sala.entra({ avisa: this.avisa, fecha }, { chave: p.chave, apelido: p.apelido, dono: true })
    } else if (p.tipo === 'liberar') {
      if (!libera()) return
      grava(MARCA, 'sim')
      sala.trocaElenco(elenco())
    } else if (SO_NO_APP.includes(p.tipo)) this.avisa({ tipo: 'recusa', motivo: 'Aqui é só amostra: use "Jogar neste PC". Sala online, só no app.' })
    else this.lugar?.recebe(p)
  }
  close() {
    this.readyState = 3
    this.lugar?.sai()
  }
}
Object.assign(globalThis, { WebSocket: Soquete })
