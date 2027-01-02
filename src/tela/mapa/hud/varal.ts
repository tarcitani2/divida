import { comCor, el } from '../../nucleo/elementos.ts'
import type { Contexto } from '../../nucleo/tela.ts'
import { comSinal, reais } from '../../nucleo/texto.ts'
import { criaRetrato } from '../../personagens/retrato.ts'

const curto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

/** Todos pendurados na ordem da vez, com nome e dinheiro. */
export function criaVaral(ctx: Contexto) {
  const raiz = el('ol', { className: 'varal', ariaLabel: 'Placar' })
  const cartoes = new Map<string, { li: HTMLElement; dinheiro: HTMLElement; quem: HTMLElement; retrato: ReturnType<typeof criaRetrato> }>()
  const cria = (id: string) => {
    const dinheiro = el('b')
    const quem = el('small')
    const retrato = criaRetrato(id)
    const li = el('li', {}, retrato.raiz, el('div', {}, el('span', { textContent: ctx.nome(id) }), dinheiro, quem))
    comCor(li, ctx.cor(id))
    cartoes.set(id, { li, dinheiro, quem, retrato })
    raiz.append(li)
  }
  return {
    raiz,
    atualiza() {
      const p = ctx.sala.partida!
      const ordem = p.jogadores.map((j) => j.id)
      if ([...cartoes.keys()].join() !== ordem.join()) {
        cartoes.clear()
        raiz.replaceChildren()
        ordem.forEach(cria)
        raiz.dataset.cheio = String(ordem.length > 9)
      }
      const maior = Math.max(...p.jogadores.map((j) => j.totais?.patrimonio ?? -Infinity))
      const lideres = p.jogadores.filter((j) => j.totais?.patrimonio === maior)
      const coberto = p.jogadores.some((j) => !j.totais)
      raiz.dataset.coberto = String(coberto)
      for (const j of p.jogadores) {
        const { li, dinheiro, quem } = cartoes.get(j.id)!
        const lugar = ctx.sala.aberta ? ctx.sala.lugares.find((l) => l.jogador === j.id) : undefined
        li.dataset.vez = String(j.id === p.vez && p.etapa !== 'fim')
        li.dataset.lider = String(!coberto && lideres.length === 1 && lideres[0] === j)
        li.dataset.caiu = String(!!lugar && !lugar.conectado)
        dinheiro.textContent = !j.totais ? 'R$ ???' : ordem.length > 9 ? curto.format(j.totais.dinheiro) : reais(j.totais.dinheiro)
        const deve = j.totais?.divida ? `deve ${ordem.length > 9 ? curto.format(j.totais.divida) : reais(j.totais.divida)}` : ''
        // só cabe uma coisa por vez: quem caiu, depois quem deve, depois quem é
        quem.textContent = lugar && !lugar.conectado ? 'caiu' : deve || [lugar?.apelido, j.chegou ? 'chegou' : ''].filter(Boolean).join(' · ')
      }
    },
    /** Balança o cartão e solta o valor ganho ou perdido. */
    reage(id: string, valor: number) {
      const { li, retrato } = cartoes.get(id)!
      retrato.mostra(valor < 0 ? 'triste' : 'riso')
      const solta = el('i', { textContent: comSinal(valor), className: valor < 0 ? 'perdeu' : 'ganhou' })
      li.classList.remove('ganhou', 'perdeu')
      void li.offsetWidth // reinicia a animação
      li.classList.add(valor < 0 ? 'perdeu' : 'ganhou')
      li.append(solta)
      solta.onanimationend = () => {
        solta.remove()
        retrato.mostra('sorriso')
      }
    },
  }
}
