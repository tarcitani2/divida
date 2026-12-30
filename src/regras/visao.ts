import type { Conteudo } from '../contratos/conteudo.ts'
import type { Acontecimento, Partida, Visao } from '../contratos/partida.ts'
import { dilemaDe } from './baralho.ts'
import { opcoes } from './casas.ts'
import { classifica, patrimonio } from './dinheiro.ts'

const coberto = (p: Partida) => p.chegadas.length > 0 && p.etapa.tipo !== 'fim'
/** Com o placar coberto, só vê o próprio total quem tem a tela inteira para si. */
const veTotal = (p: Partida, meus: string[], id: string) => !coberto(p) || (meus.length === 1 && meus[0] === id)

function perguntaDe({ etapa }: Partida, c: Conteudo) {
  if (etapa.tipo !== 'aposta' && etapa.tipo !== 'mista') return null
  const { titulo, pergunta } = dilemaDe(c, etapa).texto
  return { titulo, texto: pergunta }
}

export function visaoDe(p: Partida, meus: string[], c: Conteudo): Visao {
  return {
    turno: p.turno,
    etapa: p.etapa.tipo,
    vez: p.vez,
    jogadores: p.ordem.map((id) => {
      const j = p.jogadores.find((x) => x.id === id)!
      return {
        id,
        profissao: j.profissao,
        posicao: j.posicao,
        chegou: p.chegadas.includes(id),
        totais: veTotal(p, meus, id) ? { dinheiro: j.dinheiro, divida: j.divida, patrimonio: patrimonio(j) } : null,
      }
    }),
    pergunta: perguntaDe(p, c),
    opcoes: opcoes(p, c),
    votacao: p.chegadas.length >= 3 && p.etapa.tipo !== 'fim' ? p.votos : null,
    resultado: p.etapa.tipo === 'fim' ? classifica(p) : null,
  }
}

/** Empréstimo entrega que o saldo zerou: com o placar coberto, só o dono fica sabendo. */
export const acontecimentosVisiveis = (lista: Acontecimento[], p: Partida, meus: string[]) =>
  lista.filter((a) => a.tipo !== 'emprestimo' || veTotal(p, meus, a.jogador))
