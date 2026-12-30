import type { Visao } from '../../../contratos/partida.ts'
import { comCor, el } from '../../nucleo/elementos.ts'
import type { Contexto } from '../../nucleo/tela.ts'
import { reais } from '../../nucleo/texto.ts'
import { criaRetrato } from '../../personagens/retrato.ts'

/** Ingresso com quem joga agora: a informação principal do canto esquerdo. */
export function criaVez(ctx: Contexto) {
  const raiz = el('section', { className: 'ingresso', ariaLabel: 'Quem joga' })
  let quem = ''
  return {
    raiz,
    atualiza(p: Visao) {
      const j = p.jogadores.find((x) => x.id === p.vez)!
      const { totais } = j
      const posicao = totais && 1 + p.jogadores.filter((o) => (o.totais?.patrimonio ?? -Infinity) > totais.patrimonio).length
      comCor(raiz, ctx.cor(j.id))
      raiz.replaceChildren(
        el('div', { className: 'foto' }, criaRetrato(j.id).raiz),
        el(
          'div',
          { className: 'dados' },
          el('strong', { textContent: ctx.nome(j.id) }),
          el('span', { textContent: ctx.jogo.profissoes.find((x) => x.id === j.profissao)?.nome ?? 'Sem profissão ainda' }),
          el('b', { textContent: totais ? reais(totais.dinheiro) : 'R$ ???' }),
          ...(totais?.divida ? [el('small', { textContent: `deve ${reais(totais.divida)}` })] : []),
        ),
        el('div', { className: 'canhoto', textContent: posicao && !p.jogadores.some((o) => !o.totais) ? `${posicao}º` : '?' }),
      )
      if (quem !== j.id) raiz.animate([{ transform: 'translateX(-110%)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,1.5,.5,1)' })
      quem = j.id
    },
  }
}
