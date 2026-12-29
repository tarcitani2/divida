import type { Acontecimento } from '../../../contratos/partida.ts'
import { TEMPOS } from '../../../contratos/tempos.ts'
import { comCor, el } from '../../nucleo/elementos.ts'
import { calmo, espera } from '../../nucleo/ritmo.ts'
import type { Contexto } from '../../nucleo/tela.ts'
import { comSinal } from '../../nucleo/texto.ts'
import { relata } from '../relato.ts'

/** Conta o que a casa fez. Dá lugar ao palco na Fase 5. */
export function criaCartaz(ctx: Contexto) {
  const raiz = el('div', { className: 'cartaz', hidden: true })
  raiz.ariaLive = 'polite'
  return {
    raiz,
    async mostra(lista: Acontecimento[]) {
      const situacao = lista.find((a) => a.tipo === 'situacao')
      const total = lista.reduce((n, a) => (a.tipo === 'dinheiro' && a.motivo !== 'pagamento' ? n + a.valor : n), 0)
      raiz.replaceChildren(
        ...(situacao ? [el('h2', { textContent: situacao.titulo }), el('p', { textContent: `“${situacao.fala}”` })] : []),
        ...lista.filter((a) => a.tipo !== 'situacao' && !(situacao && a.tipo === 'dinheiro' && a.motivo === 'sorte')).map((a) => el('p', { textContent: relata(a, ctx.nome) })),
        ...(situacao ? [el('b', { className: total < 0 ? 'perdeu' : 'ganhou', textContent: comSinal(total) })] : []),
      )
      raiz.hidden = false
      await espera(TEMPOS.cartaz)
      raiz.hidden = true
    },
    /** A ordem sorteada, um nome por vez. */
    async ordem(ids: string[]) {
      const lista = el('ol')
      raiz.replaceChildren(el('h2', { textContent: 'Ordem de jogada' }), lista)
      raiz.hidden = false
      for (const id of ids) {
        lista.append(comCor(el('li', { textContent: ctx.nome(id) }), ctx.cor(id)))
        if (!calmo) await espera(TEMPOS.nomeDaOrdem)
      }
      await espera(TEMPOS.cartaz)
      raiz.hidden = true
    },
  }
}
