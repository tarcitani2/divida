import falas from '../../../conteudo/falas/final.json' with { type: 'json' }
import type { Resultado } from '../../contratos/partida.ts'
import type { Roteiro } from './roteiro.ts'

export interface Fala {
  quando: number
  quem: string
  texto: string
}
const um = (lista: string[], i: number) => lista[Math.abs(i) % lista.length]!
const DO_LUGAR: Record<number, string[]> = { 1: falas.primeiro, 2: falas.segundo, 3: falas.terceiro }

/** Quem fala o quê, e quando. Depois da festa a provocação não para até alguém sair. */
export function* provoca({ passos, fim }: Roteiro, resultado: Resultado[]): Generator<Fala> {
  const terceiro = passos.find((p) => p.lugar === 3)?.quem[0]
  for (const p of passos) {
    if (p.engano) yield { quando: p.engano.acha + 0.15, quem: p.engano.quem, texto: um(falas.engano, resultado.length) }
    yield { quando: p.cai + 0.7, quem: p.quem[0]!, texto: um(DO_LUGAR[p.lugar]!, resultado.length + p.lugar) }
    if (p.lugar === 2 && terceiro) yield { quando: p.cai + 1.7, quem: terceiro, texto: um(falas.terceiroParaSegundo, resultado.length) }
  }
  for (let n = 0; ; n++) {
    // o campeão fala mais que todo mundo
    const r = n % 4 === 0 ? resultado[0]! : resultado[1 + ((n * 3) % (resultado.length - 1))]!
    const lista = r.lugar === 1 ? falas.primeiro : r.lugar === 2 ? falas.segundoReclama : r.lugar === 3 && n % 3 ? falas.terceiroParaSegundo : falas.resto
    yield { quando: fim + 3.6 + n * 1.3, quem: r.jogador, texto: um(lista, n * 5 + r.lugar) }
  }
}
