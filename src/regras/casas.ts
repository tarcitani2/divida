import type { Conteudo, SituacaoPronta } from '../contratos/conteudo.ts'
import type { Motivo, Partida, Visao } from '../contratos/partida.ts'
import { faixa, movimenta } from './dinheiro.ts'
import { jogadorDe, trechoDe, type Jogada } from './jogada.ts'
import { dilemaDe, tira, type DoTipo } from './baralho.ts'
import { ajusta, daProfissao } from './profissoes.ts'
import { sorteia, sorteiaInteiro } from './sorteio.ts'

const fator = (p: Partida, c: Conteudo) => (trechoDe(c, jogadorDe(p, p.vez).posicao.trecho).dobro ? 2 : 1)

/** O que quem está na vez pode escolher agora, já com os valores que valem naquela casa. */
export function opcoes(p: Partida, c: Conteudo): Visao['opcoes'] {
  const { aposta, mista } = c.economia
  const vezes = fator(p, c)
  const { etapa } = p
  const texto = (i: 0 | 1) => (etapa.tipo === 'aposta' || etapa.tipo === 'mista' ? dilemaDe(c, etapa).texto.opcoes[i] : undefined)
  const opcao = (id: string, i: 0 | 1, ...valores: number[]) => ({ id, texto: texto(i), dobro: vezes > 1, valores: valores.map((v) => ajusta(c, jogadorDe(p, p.vez), etapa.tipo as Motivo, v * vezes)) })
  switch (etapa.tipo) {
    case 'caminho':
      return trechoDe(c, jogadorDe(p, p.vez).posicao.trecho).segue.map((id) => ({ id, dobro: trechoDe(c, id).dobro, valores: [] }))
    case 'aposta':
      return [opcao('seguro', 0, aposta.seguro), opcao('arriscado', 1, aposta.arriscado.ganha, -aposta.arriscado.perde)]
    case 'mista':
      return [opcao('cauteloso', 0, mista.cauteloso.de, mista.cauteloso.ate), opcao('ousado', 1, mista.ousado.de, mista.ousado.ate)]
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
    case 'mista': {
      const { s, versao } = tira(j, casa)
      j.p.etapa = { tipo: casa, situacao: s.id, versao }
      return true
    }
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

export function resolveEscolha(j: Jogada, etapa: Extract<Partida['etapa'], { situacao: string }>, opcao: string) {
  const { p, c } = j
  const [a, b] = opcoes(p, c).find((o) => o.id === opcao)!.valores as [number, number?]
  const valor = b === undefined ? a : etapa.tipo === 'aposta' ? (sorteia(p) < c.economia.aposta.arriscado.chance ? a : b) : sorteiaInteiro(p, a, b)
  const { s, texto } = dilemaDe(c, etapa)
  const fala = (b === undefined && texto.seguro) || (valor < 0 ? texto.perdeu : texto.ganhou)
  encena(j, etapa.tipo, s, texto.titulo, fala, valor)
}

type Carta<T extends 'sorte' | 'reviravolta'> = { s: DoTipo<T>; texto: DoTipo<T>['versoes'][number] }

/** Tudo que mexe com dinheiro numa casa passa pelo palco. */
function encena(j: Jogada, motivo: Motivo, { cena }: SituacaoPronta, titulo: string, fala: string, valor: number) {
  j.aconteceu.push({ tipo: 'situacao', jogador: j.p.vez, titulo, fala, valor, cena })
  movimenta(j, j.p.vez, motivo, valor)
}

/** `carta` só vem do modo teste; sem ela, sai do baralho. */
export function sorte(j: Jogada, carta: Carta<'sorte'> = tira(j, 'sorte')) {
  const { p, c } = j
  const { s, texto } = carta
  encena(j, 'sorte', s, texto.titulo, texto.fala, ajusta(c, jogadorDe(p, p.vez), 'sorte', texto.dinheiro * fator(p, c)))
}

export function reviravolta(j: Jogada, carta?: Carta<'reviravolta'>) {
  const { p, c } = j
  const r = c.economia.reviravolta
  const eu = jogadorDe(p, p.vez)
  const noFinal = !trechoDe(c, eu.posicao.trecho).segue.length
  const chance = (noFinal ? r.chanceBoaNoFinal : r.chanceBoa)[faixa(p, eu.id)]
  const boa = carta ? carta.s.lado === 'ganha' : sorteia(p) < chance
  const valor = boa
    ? sorteiaInteiro(p, r.ganhoDe, r.ganhoAte) * (noFinal ? r.ganhoNoFinal : 1)
    : -eu.dinheiro * (r.perdaDe + sorteia(p) * (r.perdaAte - r.perdaDe))
  const { s, texto } = carta ?? tira(j, 'reviravolta', boa ? 'ganha' : 'perde')
  // `|| 0` tira o zero negativo de quem já não tinha nada
  encena(j, 'reviravolta', s, texto.titulo, texto.fala, ajusta(c, eu, 'reviravolta', Math.round(valor)) || 0)
}
