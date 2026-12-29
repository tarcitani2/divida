import type { Conteudo } from '../contratos/conteudo.ts'
import type { Acao, Partida, Premiacao } from '../contratos/partida.ts'
import { opcoes } from './casas.ts'
import { classifica, patrimonio } from './dinheiro.ts'
import { aplica, criaPartida } from './partida.ts'
import { minigames, qualMinigame } from './minigames/index.ts'
import { retira, sorteia } from './sorteio.ts'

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
    const acao: Acao | Premiacao = p.etapa.tipo === 'minigame' ? { tipo: 'premiar', premios: brinca(p.etapa.numero, p.ordem, () => sorteia(escolhas), c) } : lista.length ? { tipo: 'escolher', opcao: retira(escolhas, lista).id } : { tipo: 'girar' }
    r = aplica(p, acao, c, p.ordem)
  }
  if (!r.ok) throw new Error(`Semente ${semente}: ${r.motivo}`)
  const vencedores = classifica(r.partida).filter((x) => x.lugar === 1).map((x) => x.jogador)
  return { partida: r.partida, viradaDoUltimo: vencedores.includes(ultimos[Math.floor(ultimos.length / 2)]!) }
}

/** A mesa jogando qualquer nota: cada um aperta e solta ao acaso. */
function brinca(numero: number, jogadores: string[], acaso: () => number, c: Conteudo) {
  const jogo = minigames[qualMinigame(numero, false)]
  const e = jogo.cria(jogadores, acaso)
  while (!jogo.acabou(e)) {
    const quem = jogadores[Math.floor(acaso() * jogadores.length)]!
    jogo.gesto(e, quem, (['aperta', 'solta', 'pagar', 'fugir'] as const)[Math.floor(acaso() * 4)]!)
    jogo.passa(e, 0.1, acaso)
  }
  return jogo.premios(e, c.economia.minigame, acaso)
}
