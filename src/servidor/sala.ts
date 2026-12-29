import { randomInt } from 'node:crypto'
import type { Conteudo } from '../contratos/conteudo.ts'
import type { Aviso, Pedido } from '../contratos/mensagens.ts'
import type { Acontecimento, Partida } from '../contratos/partida.ts'
import { aplica, criaPartida } from '../regras/partida.ts'
import { acontecimentosVisiveis, visaoDe } from '../regras/visao.ts'
import type { Guarda } from './guarda.ts'

export interface Tela {
  avisa(a: Aviso): void
}

const POR_TELA = 4

export function criaSala(conteudo: Conteudo, guarda: Guarda) {
  const telas = new Set<Tela>()
  const escolhas = new Map<string, Tela>()
  let donos = new Map<string, Tela>()
  let partida: Partida | null = guarda.salva

  /** Lugar cujo dono fechou a tela responde a qualquer outra: aqui todas são do mesmo PC. */
  const mexe = (tela: Tela, jogador: string) => {
    const dono = donos.get(jogador)
    return !dono || dono === tela
  }
  const conta = (tela: Tela, aconteceu: Acontecimento[] = []) => {
    const meus = partida?.ordem.filter((id) => mexe(tela, id)) ?? []
    tela.avisa({
      tipo: 'sala',
      escolhas: [...escolhas].map(([personagem, dono]) => ({ personagem, minha: dono === tela })),
      meus,
      partida: partida && visaoDe(partida, meus, conteudo),
      acontecimentos: partida ? acontecimentosVisiveis(aconteceu, partida, meus) : [],
    })
  }
  const contaTodas = (aconteceu?: Acontecimento[]) => telas.forEach((t) => conta(t, aconteceu))

  const muda = (tela: Tela, r: ReturnType<typeof aplica>) => {
    if (!r.ok) return tela.avisa({ tipo: 'recusa', motivo: r.motivo })
    partida = r.partida
    try {
      guarda.grava(partida)
    } catch (erro) {
      console.error(`Não gravou a partida: ${erro}`)
      telas.forEach((t) => t.avisa({ tipo: 'recusa', motivo: 'Não deu para salvar no disco. O jogo segue, mas não feche o app.' }))
    }
    contaTodas(r.acontecimentos)
  }

  return {
    entra(tela: Tela) {
      telas.add(tela)
      conta(tela)
    },
    sai(tela: Tela) {
      telas.delete(tela)
      for (const mapa of [escolhas, donos]) for (const [id, dono] of mapa) if (dono === tela) mapa.delete(id)
      contaTodas()
    },
    recebe(tela: Tela, pedido: Pedido) {
      const recusa = (motivo: string) => tela.avisa({ tipo: 'recusa', motivo })
      switch (pedido.tipo) {
        case 'pegar': {
          const { personagem } = pedido
          const dono = escolhas.get(personagem)
          if (dono === tela) return
          if (dono) return recusa('Esse já é de outra tela.')
          if (!conteudo.personagens.some((p) => p.id === personagem)) return recusa('Esse personagem não existe.')
          if ([...escolhas.values()].filter((t) => t === tela).length >= POR_TELA) return recusa(`No mesmo PC, até ${POR_TELA} por tela.`)
          escolhas.set(personagem, tela)
          return contaTodas()
        }
        case 'soltar':
          if (escolhas.get(pedido.personagem) === tela) escolhas.delete(pedido.personagem)
          return contaTodas()
        case 'comecar': {
          const r = criaPartida([...escolhas.keys()], randomInt(2 ** 31), conteudo)
          if (r.ok) {
            donos = new Map(escolhas)
            escolhas.clear()
          }
          return muda(tela, r)
        }
        case 'jogar': {
          if (!partida) return recusa('Não há partida em andamento.')
          const { acao } = pedido
          if (acao.tipo === 'votar') {
            if (!mexe(tela, acao.jogador)) return recusa('Esse jogador é de outra tela.')
          } else {
            if (pedido.turno !== partida.turno) return
            if (!mexe(tela, partida.vez)) return recusa('Agora não é a sua vez.')
          }
          return muda(tela, aplica(partida, acao, conteudo, partida.ordem))
        }
      }
    },
  }
}
