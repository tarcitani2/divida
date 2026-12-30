import type { Conteudo } from '../contratos/conteudo.ts'
import type { Acao, Partida, Premiacao } from '../contratos/partida.ts'
import { opcoes } from './casas.ts'
import { classifica, patrimonio } from './dinheiro.ts'
import { minigames, qualMinigame } from './minigames/index.ts'
import { aplica, criaPartida } from './partida.ts'
import { retira, sorteia } from './sorteio.ts'

/** Como alguém joga: por onde vai e quanto arrisca. Sem estilo, escolhe ao acaso. */
export interface Estilo {
  caminho?: 'rua' | 'passarela'
  /** primeira opção é a segura, segunda a arriscada */
  risco?: 0 | 1
}

/** Joga uma partida inteira sozinho, sem votar. `estilos` vale pela posição na lista de personagens. */
export function joga(quantos: number, semente: number, c: Conteudo, estilos: Estilo[] = []) {
  const quem = c.personagens.slice(0, quantos).map((x) => x.id)
  let r = criaPartida(quem, semente, c)
  // sorteio das escolhas separado do da partida
  const escolhas = { sorteio: ~semente } as Partida
  /** quem estava em último e em primeiro a cada turno */
  const [ultimos, lideres]: [string[], string[]] = [[], []]
  while (r.ok && r.partida.etapa.tipo !== 'fim') {
    const p = r.partida
    ultimos[p.turno - 1] = p.jogadores.reduce((a, b) => (patrimonio(b) < patrimonio(a) ? b : a)).id
    lideres[p.turno - 1] = p.jogadores.reduce((a, b) => (patrimonio(b) > patrimonio(a) ? b : a)).id
    r = aplica(p, decide(p, c, escolhas, estilos[quem.indexOf(p.vez)] ?? {}), c, p.ordem)
  }
  if (!r.ok) throw new Error(`Semente ${semente}: ${r.motivo}`)
  const vencedores = classifica(r.partida).filter((x) => x.lugar === 1).map((x) => x.jogador)
  return {
    partida: r.partida,
    vencedores,
    viradaDoUltimo: vencedores.includes(ultimos[Math.floor(ultimos.length / 2)]!),
    trocasDeLider: lideres.filter((id, i) => i && id !== lideres[i - 1]).length,
  }
}

function decide(p: Partida, c: Conteudo, escolhas: Partida, { caminho, risco }: Estilo): Acao | Premiacao {
  if (p.etapa.tipo === 'minigame') return { tipo: 'premiar', premios: brinca(p.etapa.numero, p.ordem, () => sorteia(escolhas), c) }
  const lista = opcoes(p, c)
  if (!lista.length) return { tipo: 'girar' }
  const preferida = p.etapa.tipo === 'caminho' ? lista.find((o) => o.id === caminho) : risco === undefined ? undefined : lista[risco]
  return { tipo: 'escolher', opcao: (preferida ?? retira(escolhas, lista)).id }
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
