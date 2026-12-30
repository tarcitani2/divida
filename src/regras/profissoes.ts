import type { Conteudo } from '../contratos/conteudo.ts'
import type { Jogador, Motivo } from '../contratos/partida.ts'
import { jogadorDe, type Jogada } from './jogada.ts'
import { retira } from './sorteio.ts'

const profissaoDe = (c: Conteudo, j: Jogador) => c.profissoes.find((x) => x.id === j.profissao)

export const salario = (c: Conteudo, j: Jogador) => profissaoDe(c, j)?.salario ?? c.economia.pagamento.valor

/** O valor já com a vantagem de quem recebe ou paga. */
export function ajusta(c: Conteudo, j: Jogador, motivo: Motivo, valor: number) {
  const v = profissaoDe(c, j)?.vantagem
  const vale = v && v.motivo === motivo && (v.quando === 'ganha' ? valor > 0 : valor < 0)
  return vale ? Math.round(valor * v.fator) : valor
}

const sorteada = ({ p, c }: Jogada) => retira(p, c.profissoes.filter((x) => !p.jogadores.some((j) => j.profissao === x.id)))

/** Dá uma profissão a quem está na vez: a pedida, ou uma que ninguém tem. */
export function daProfissao(j: Jogada, x = sorteada(j)) {
  const { p, aconteceu } = j
  jogadorDe(p, p.vez).profissao = x.id
  aconteceu.push({ tipo: 'profissao', jogador: p.vez, profissao: x.id, cena: x.cena })
}
