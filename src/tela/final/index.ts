import { el } from '../nucleo/elementos.ts'
import type { Tela } from '../nucleo/tela.ts'
import { reais } from '../nucleo/texto.ts'

export const tela: Tela = {
  id: 'final',
  monta(raiz, ctx) {
    const resultado = ctx.sala.partida?.resultado
    if (!resultado) return ctx.sai()
    const vencedores = resultado.filter((r) => r.lugar === 1).map((r) => ctx.nome(r.jogador))
    raiz.append(
      el('h1', { textContent: vencedores.length > 1 ? `Empate: ${vencedores.join(' e ')}` : `${vencedores[0]} venceu` }),
      el(
        'table',
        { className: 'placar' },
        el('thead', {}, el('tr', {}, ...['Lugar', 'Jogador', 'Dinheiro', 'Dívida', 'Patrimônio'].map((t) => el('th', { scope: 'col', textContent: t })))),
        el(
          'tbody',
          {},
          ...resultado.map((r) =>
            el('tr', {}, ...[`${r.lugar}º`, ctx.nome(r.jogador), reais(r.dinheiro), reais(r.divida), reais(r.patrimonio)].map((t) => el('td', { textContent: t }))),
          ),
        ),
      ),
      el(
        'div',
        { className: 'botoes' },
        ...(ctx.jogo.dono ? [el('button', { textContent: 'Jogar de novo', autofocus: true, onclick: () => (ctx.pede({ tipo: 'nova' }), ctx.navega('escolha')) })] : []),
        el('button', { textContent: ctx.jogo.dono ? 'Voltar ao título' : 'Sair da sala', onclick: () => ctx.sai() }),
      ),
    )
  },
}
