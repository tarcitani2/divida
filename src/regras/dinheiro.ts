import type { Jogador, Motivo, Partida, Resultado } from '../contratos/partida.ts'
import { jogadorDe, type Jogada } from './jogada.ts'

/** Único lugar em que o dinheiro muda. Faltou? Empresta a diferença, com juros cobrados uma vez. */
export function movimenta({ p, c, aconteceu }: Jogada, id: string, motivo: Motivo, valor: number) {
  const j = jogadorDe(p, id)
  j.dinheiro += valor
  p.extrato.push({ turno: p.turno, jogador: id, motivo, valor, divida: 0 })
  if (motivo !== 'inicio') aconteceu.push({ tipo: 'dinheiro', jogador: id, motivo, valor })
  if (j.dinheiro >= 0) return
  const falta = -j.dinheiro
  const divida = falta + Math.round(falta * c.economia.emprestimo.juros)
  j.dinheiro = 0
  j.divida += divida
  p.extrato.push({ turno: p.turno, jogador: id, motivo: 'emprestimo', valor: falta, divida })
  aconteceu.push({ tipo: 'emprestimo', jogador: id, valor: falta, divida })
}

export const patrimonio = (j: Jogador) => j.dinheiro + j.bens.reduce((s, b) => s + b.valor, 0) - j.divida

/** Posição para a reviravolta: um terço em cada ponta. Empate com outra faixa cai no meio. */
export function faixa(p: Partida, id: string): 'baixo' | 'meio' | 'cima' {
  const meu = patrimonio(jogadorDe(p, id))
  const outros = p.jogadores.filter((j) => j.id !== id).map(patrimonio)
  const terco = Math.max(1, Math.floor(p.jogadores.length / 3))
  if (outros.filter((v) => v <= meu).length < terco) return 'baixo'
  if (outros.filter((v) => v >= meu).length < terco) return 'cima'
  return 'meio'
}

/** Do maior patrimônio para o menor. Empatados dividem o lugar. */
export function classifica(p: Partida): Resultado[] {
  const contas = p.jogadores.map((j) => ({ jogador: j.id, dinheiro: j.dinheiro, divida: j.divida, patrimonio: patrimonio(j) }))
  return contas
    .map((r) => ({ ...r, lugar: 1 + contas.filter((o) => o.patrimonio > r.patrimonio).length }))
    .sort((a, b) => a.lugar - b.lugar)
}
