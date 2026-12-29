import type { Conteudo } from '../contratos/conteudo.ts'
import type { Motivo, Partida, Visao } from '../contratos/partida.ts'
import { faixa, movimenta } from './dinheiro.ts'
import { jogadorDe, trechoDe, type Jogada } from './jogada.ts'
import { ajusta, daProfissao } from './profissoes.ts'
import { retira, sorteia, sorteiaInteiro } from './sorteio.ts'

const fator = (p: Partida, c: Conteudo) => (trechoDe(c, jogadorDe(p, p.vez).posicao.trecho).dobro ? 2 : 1)

/** O que quem está na vez pode escolher agora, já com os valores que valem naquela casa. */
export function opcoes(p: Partida, c: Conteudo): Visao['opcoes'] {
  const { aposta, mista } = c.economia
  const vezes = fator(p, c)
  const { etapa } = p
  const opcao = (id: string, ...valores: number[]) => ({ id, dobro: vezes > 1, valores: valores.map((v) => ajusta(c, jogadorDe(p, p.vez), etapa.tipo as Motivo, v * vezes)) })
  switch (etapa.tipo) {
    case 'caminho':
      return trechoDe(c, jogadorDe(p, p.vez).posicao.trecho).segue.map((id) => ({ id, dobro: trechoDe(c, id).dobro, valores: [] }))
    case 'aposta':
      return [opcao('seguro', aposta.seguro), opcao('arriscado', aposta.arriscado.ganha, -aposta.arriscado.perde)]
    case 'mista':
      return [opcao('cauteloso', mista.cauteloso.de, mista.cauteloso.ate), opcao('ousado', mista.ousado.de, mista.ousado.ate)]
    default:
      return []
  }
}

/** Acontece a casa onde parou. Devolve true se falta a pessoa escolher. */
export function resolveCasa(j: Jogada): boolean {
  const eu = jogadorDe(j.p, j.p.vez)
  const casa = trechoDe(j.c, eu.posicao.trecho).casas[eu.posicao.casa]
  switch (casa) {
    case 'aposta':
    case 'mista':
      j.p.etapa = { tipo: casa }
      return true
    case 'sorte':
      sorte(j)
      return false
    case 'reviravolta':
      reviravolta(j)
      return false
    case 'profissao':
      if (eu.profissao) sorte(j)
      else daProfissao(j)
      return false
    case 'minigame':
      j.p.etapa = { tipo: 'minigame', numero: j.p.minigames++ }
      return true
    default: // pagamento já foi pago ao passar
      return false
  }
}

export function resolveEscolha(j: Jogada, casa: 'aposta' | 'mista', opcao: string) {
  const { p, c } = j
  const [a, b] = opcoes(p, c).find((o) => o.id === opcao)!.valores as [number, number?]
  const valor = b === undefined ? a : casa === 'aposta' ? (sorteia(p) < c.economia.aposta.arriscado.chance ? a : b) : sorteiaInteiro(p, a, b)
  movimenta(j, p.vez, casa, valor)
}

function sorte(j: Jogada) {
  const { p, c } = j
  const eu = jogadorDe(p, p.vez)
  const naMesa = () => c.situacoes.filter((s) => p.baralho.includes(s.id))
  if (!naMesa().some((s) => !s.profissoes.length)) p.baralho = c.situacoes.map((s) => s.id)
  const proprias = naMesa().filter((s) => s.profissoes.includes(eu.profissao ?? ''))
  const s = retira(p, sorteia(p) < c.economia.propria && proprias.length ? proprias : naMesa().filter((x) => !x.profissoes.length))
  p.baralho = p.baralho.filter((id) => id !== s.id)
  const valor = ajusta(c, eu, 'sorte', s.efeito.dinheiro * fator(p, c))
  j.aconteceu.push({ tipo: 'situacao', jogador: p.vez, titulo: s.titulo, fala: s.fala, valor, cena: s.cena })
  movimenta(j, p.vez, 'sorte', valor)
}

function reviravolta(j: Jogada) {
  const { p, c } = j
  const r = c.economia.reviravolta
  const eu = jogadorDe(p, p.vez)
  const noFinal = !trechoDe(c, eu.posicao.trecho).segue.length
  const chance = (noFinal ? r.chanceBoaNoFinal : r.chanceBoa)[faixa(p, eu.id)]
  const valor =
    sorteia(p) < chance
      ? Math.round(sorteiaInteiro(p, r.ganhoDe, r.ganhoAte) * (noFinal ? r.ganhoNoFinal : 1))
      : -Math.round(eu.dinheiro * (r.perdaDe + sorteia(p) * (r.perdaAte - r.perdaDe)))
  movimenta(j, eu.id, 'reviravolta', ajusta(c, eu, 'reviravolta', valor))
}
