import type { Conteudo } from '../contratos/conteudo.ts'
import type { Acao, Acontecimento, Partida, Premiacao } from '../contratos/partida.ts'
import { opcoes, resolveCasa, resolveEscolha } from './casas.ts'
import { movimenta } from './dinheiro.ts'
import { jogadorDe, trechoDe, type Jogada } from './jogada.ts'
import { salario } from './profissoes.ts'
import { retira, sorteiaInteiro } from './sorteio.ts'

type Resposta = { ok: true; partida: Partida; acontecimentos: Acontecimento[] } | { ok: false; motivo: string }

const recusa = (motivo: string): Resposta => ({ ok: false, motivo })
const pronta = (j: Jogada): Resposta => ({ ok: true, partida: j.p, acontecimentos: j.aconteceu })

export function criaPartida(personagens: string[], semente: number, c: Conteudo): Resposta {
  if (personagens.length < 2 || personagens.length > 12) return recusa('A partida é de 2 a 12 jogadores.')
  if (new Set(personagens).size < personagens.length) return recusa('Tem personagem repetido.')
  if (personagens.some((id) => !c.personagens.some((x) => x.id === id))) return recusa('Esse personagem não existe.')
  const p: Partida = {
    semente,
    sorteio: semente,
    turno: 1,
    etapa: { tipo: 'girar' },
    ordem: [],
    vez: '',
    jogadores: personagens.map((id) => ({
      id, profissao: null, bens: [], dinheiro: 0, divida: 0, posicao: { trecho: c.mapa.largada, casa: -1 },
    })),
    chegadas: [],
    votos: [],
    baralho: [],
    versoes: {},
    minigames: 0,
    extrato: [],
  }
  const j: Jogada = { p, c, conectados: personagens, aconteceu: [] }
  const urna = [...personagens]
  while (urna.length) p.ordem.push(retira(p, urna))
  p.vez = p.ordem[0]!
  for (const id of personagens) movimenta(j, id, 'inicio', c.economia.dinheiroInicial)
  j.aconteceu.push({ tipo: 'ordem', ordem: p.ordem })
  return pronta(j)
}

/** Ação e partida entram; partida nova e acontecimentos saem. A recebida nunca muda. */
export function aplica(partida: Partida, acao: Acao | Premiacao, c: Conteudo, conectados: string[]): Resposta {
  const { etapa } = partida
  if (etapa.tipo === 'fim') return recusa('A partida já acabou.')
  const p: Partida = {
    ...partida,
    jogadores: partida.jogadores.map((x) => ({ ...x })),
    chegadas: [...partida.chegadas],
    votos: [...partida.votos],
    baralho: [...partida.baralho],
    versoes: { ...partida.versoes },
    extrato: [...partida.extrato],
  }
  const j: Jogada = { p, c, conectados, aconteceu: [] }

  if (acao.tipo === 'votar') {
    if (p.chegadas.length < 3) return recusa('A votação só abre com três na chegada.')
    if (!p.ordem.includes(acao.jogador)) return recusa('Quem não joga não vota.')
    p.votos = p.votos.filter((id) => id !== acao.jogador)
    if (acao.encerrar) p.votos.push(acao.jogador)
    return pronta(j)
  }

  if (acao.tipo === 'premiar') {
    if (etapa.tipo !== 'minigame') return recusa('Não há minigame agora.')
    for (const id of p.ordem) if (acao.premios[id]) movimenta(j, id, 'minigame', acao.premios[id])
    p.etapa = { tipo: 'girar' }
    passaVez(j)
    return pronta(j)
  }

  if (acao.tipo === 'girar') {
    if (etapa.tipo !== 'girar') return recusa('Falta escolher antes de girar.')
    const { roleta } = c.economia
    const valor = roleta[sorteiaInteiro(p, 0, roleta.length - 1)]!
    j.aconteceu.push({ tipo: 'girou', jogador: p.vez, valor })
    anda(j, valor)
    return pronta(j)
  }

  if (!opcoes(p, c).some((o) => o.id === acao.opcao)) return recusa('Essa escolha não existe agora.')
  j.aconteceu.push({ tipo: 'escolheu', jogador: p.vez, opcao: acao.opcao })
  if (etapa.tipo === 'aposta' || etapa.tipo === 'mista') {
    resolveEscolha(j, etapa, acao.opcao)
    p.etapa = { tipo: 'girar' }
    passaVez(j)
  } else if (etapa.tipo === 'caminho') {
    p.etapa = { tipo: 'girar' }
    jogadorDe(p, p.vez).posicao = { trecho: acao.opcao, casa: -1 }
    anda(j, etapa.passos)
  }
  return pronta(j)
}

function anda(j: Jogada, passos: number) {
  const { p, c } = j
  const eu = jogadorDe(p, p.vez)
  for (let falta = passos; falta > 0; falta--) {
    const trecho = trechoDe(c, eu.posicao.trecho)
    if (eu.posicao.casa === trecho.casas.length - 1) {
      if (!trecho.segue.length) return chega(j)
      if (trecho.segue.length > 1) {
        p.etapa = { tipo: 'caminho', passos: falta }
        j.aconteceu.push({ tipo: 'andou', jogador: eu.id, posicao: eu.posicao })
        return
      }
      eu.posicao = { trecho: trecho.segue[0]!, casa: -1 }
    }
    eu.posicao = { ...eu.posicao, casa: eu.posicao.casa + 1 }
    if (trechoDe(c, eu.posicao.trecho).casas[eu.posicao.casa] === 'pagamento') movimenta(j, eu.id, 'pagamento', salario(c, eu))
  }
  j.aconteceu.push({ tipo: 'andou', jogador: eu.id, posicao: eu.posicao })
  if (!resolveCasa(j)) passaVez(j)
}

function chega(j: Jogada) {
  const { p, c } = j
  p.chegadas.push(p.vez)
  j.aconteceu.push({ tipo: 'chegou', jogador: p.vez, lugar: p.chegadas.length })
  const bonus = c.economia.chegada[p.chegadas.length - 1]
  if (bonus) movimenta(j, p.vez, 'chegada', bonus)
  if (p.chegadas.length === 3 && p.ordem.length > 3) j.aconteceu.push({ tipo: 'votacao' })
  passaVez(j)
}

function passaVez({ p, conectados, aconteceu }: Jogada) {
  const todosChegaram = p.chegadas.length === p.ordem.length
  const aprovada = p.votos.filter((id) => conectados.includes(id)).length > conectados.length / 2
  if (todosChegaram || aprovada) {
    p.etapa = { tipo: 'fim' }
    aconteceu.push({ tipo: 'fim', porVoto: !todosChegaram })
    return
  }
  do p.vez = p.ordem[(p.ordem.indexOf(p.vez) + 1) % p.ordem.length]!
  while (p.chegadas.includes(p.vez))
  p.turno++
}

/** O que o jogo faz por quem sumiu: gira, ou fica com a opção segura e o caminho sem dobro. */
export function acaoSegura(p: Partida, c: Conteudo): Acao {
  const lista = opcoes(p, c)
  if (!lista.length) return { tipo: 'girar' }
  const calma = p.etapa.tipo === 'caminho' ? lista.find((o) => !o.dobro) : undefined
  return { tipo: 'escolher', opcao: (calma ?? lista[0]!).id }
}
