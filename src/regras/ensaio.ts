import type { Conteudo } from '../contratos/conteudo.ts'
import type { Ensaio } from '../contratos/ensaio.ts'
import type { Partida } from '../contratos/partida.ts'
import { reviravolta, sorte } from './casas.ts'
import { movimenta } from './dinheiro.ts'
import { jogadorDe, rascunho, type Jogada } from './jogada.ts'
import { gira, passaVez, pronta, recusa, type Resposta } from './partida.ts'
import { daProfissao } from './profissoes.ts'
import { sorteiaInteiro } from './sorteio.ts'

/** Modo teste: manda acontecer uma coisa, pelas mesmas regras da partida. Só muda quem escolhe: a pessoa, e não a sorte. */
export function ensaia(partida: Partida, e: Exclude<Ensaio, { tipo: 'comecar' }>, c: Conteudo): Resposta {
  if (partida.etapa.tipo === 'fim') return recusa('O teste acabou. Recomece para testar mais.')
  if (partida.etapa.tipo === 'minigame') return recusa('Espere o minigame acabar.')
  const j = rascunho(partida, c, partida.ordem)
  const { p } = j
  // o que estava esperando escolha fica para trás
  p.etapa = { tipo: 'girar' }
  switch (e.tipo) {
    case 'situacao':
      return encenada(j, e.id, e.versao)
    case 'profissao': {
      const x = c.profissoes.find((x) => x.id === e.id)
      if (!x) return recusa('Essa profissão não existe.')
      for (const outro of p.jogadores) if (outro.profissao === x.id) outro.profissao = null
      daProfissao(j, x)
      passaVez(j)
      return pronta(j)
    }
    case 'minigame':
      p.etapa = { tipo: 'minigame', numero: p.minigames++, qual: e.qual }
      return pronta(j)
    case 'andar':
      gira(j, e.casas)
      return pronta(j)
    case 'ir': {
      const trecho = c.mapa.trechos.find((t) => t.id === e.trecho)
      if (!trecho) return recusa('Esse trecho não existe.')
      jogadorDe(p, p.vez).posicao = { trecho: trecho.id, casa: trecho.casas.length - 1 }
      return pronta(j)
    }
    case 'dinheiro':
      movimenta(j, p.vez, 'sorte', e.valor)
      return pronta(j)
    case 'votacao':
      if (p.ordem.length < 4) return recusa('A votação precisa de quatro jogadores ou mais.')
      p.chegadas = p.ordem.slice(0, 3)
      p.vez = p.ordem[3]!
      j.aconteceu.push({ tipo: 'votacao' })
      return pronta(j)
    case 'fim':
      // patrimônios espalhados e sem empate, com o último devendo
      p.jogadores.forEach((x, i) => Object.assign(x, { dinheiro: i * 1000 + sorteiaInteiro(p, 1, 9) * 100, divida: i ? 0 : 1200 }))
      p.chegadas = [...p.ordem]
      passaVez(j)
      return pronta(j)
  }
}

function encenada(j: Jogada, id: string, versao: number): Resposta {
  const s = j.c.situacoes.find((x) => x.id === id)
  if (!s?.versoes[versao]) return recusa('Essa situação não existe.')
  if (s.tipo === 'sorte') sorte(j, { s, texto: s.versoes[versao]! })
  else if (s.tipo === 'reviravolta') reviravolta(j, { s, texto: s.versoes[versao]! })
  else {
    j.p.etapa = { tipo: s.tipo, situacao: id, versao }
    return pronta(j)
  }
  passaVez(j)
  return pronta(j)
}
