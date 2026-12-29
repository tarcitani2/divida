import type { Conteudo } from '../contratos/conteudo.ts'
import type { Acao, Partida } from '../contratos/partida.ts'
import { opcoes } from './casas.ts'
import { classifica, patrimonio } from './dinheiro.ts'
import { aplica, criaPartida } from './partida.ts'
import { retira } from './sorteio.ts'

/** Joga uma partida inteira sozinho, com escolhas ao acaso e sem votar. */
export function joga(quantos: number, semente: number, c: Conteudo) {
  let r = criaPartida(c.personagens.slice(0, quantos).map((x) => x.id), semente, c)
  // sorteio das escolhas separado do da partida
  const escolhas = { sorteio: ~semente } as Partida
  const ultimos: string[] = [] // quem estava em último a cada turno
  while (r.ok && r.partida.etapa.tipo !== 'fim') {
    const p = r.partida
    ultimos[p.turno - 1] = p.jogadores.reduce((a, b) => (patrimonio(b) < patrimonio(a) ? b : a)).id
    const lista = opcoes(p, c)
    const acao: Acao = lista.length ? { tipo: 'escolher', opcao: retira(escolhas, lista).id } : { tipo: 'girar' }
    r = aplica(p, acao, c, p.ordem)
  }
  if (!r.ok) throw new Error(`Semente ${semente}: ${r.motivo}`)
  const vencedores = classifica(r.partida).filter((x) => x.lugar === 1).map((x) => x.jogador)
  return { partida: r.partida, viradaDoUltimo: vencedores.includes(ultimos[Math.floor(ultimos.length / 2)]!) }
}
