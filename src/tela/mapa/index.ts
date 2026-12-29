import { el } from '../nucleo/elementos.ts'
import type { Tela } from '../nucleo/tela.ts'
import { acoes } from './acoes.ts'
import { placar } from './placar.ts'
import { relata } from './relato.ts'
import { criaTrilha } from './trilha.ts'

export const tela: Tela = {
  id: 'partida',
  monta(raiz, ctx) {
    const trilha = criaTrilha(ctx.jogo.mapa, ctx.nome)
    const cabeca = el('h1')
    const botoes = el('div', { className: 'botoes' })
    const mesa = el('div')
    const historia = el('ol', { className: 'historia', reversed: true })
    historia.ariaLive = 'polite'
    raiz.append(
      trilha.raiz,
      el(
        'section',
        { className: 'lado', ariaLabel: 'Partida' },
        cabeca,
        botoes,
        mesa,
        el('h2', { textContent: 'O que aconteceu' }),
        historia,
        el('button', { textContent: 'Voltar ao título', onclick: () => ctx.navega('titulo') }),
      ),
    )
    const atualiza = () => {
      const { partida, acontecimentos } = ctx.sala
      if (!partida) return ctx.navega('titulo')
      cabeca.textContent = partida.etapa === 'fim' ? 'Fim da partida' : `Turno ${partida.turno}: ${ctx.nome(partida.vez)}`
      trilha.atualiza(partida)
      const comFoco = mesa.contains(document.activeElement) ? null : botoes
      botoes.replaceChildren(...acoes(ctx))
      mesa.replaceChildren(placar(ctx))
      for (const a of acontecimentos) historia.prepend(el('li', { textContent: relata(a, ctx.nome) }))
      comFoco?.querySelector('button')?.focus()
    }
    atualiza()
    return { atualiza }
  },
}
