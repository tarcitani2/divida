import { el } from '../nucleo/elementos.ts'
import type { Tela } from '../nucleo/tela.ts'
import { convite } from '../nucleo/convite.ts'
import { acoes } from './acoes.ts'
import { criaEspera } from './espera.ts'
import { lugares } from './lugares.ts'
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
    const espera = criaEspera(ctx)
    const vagas = el('div')
    const chamada = el('div', {}, ...convite(ctx))
    const historia = el('ol', { className: 'historia', reversed: true })
    historia.ariaLive = 'polite'
    raiz.append(
      trilha.raiz,
      el(
        'section',
        { className: 'lado', ariaLabel: 'Partida' },
        cabeca,
        botoes,
        espera.raiz,
        vagas,
        mesa,
        chamada,
        el('h2', { textContent: 'O que aconteceu' }),
        historia,
        el('button', { textContent: ctx.jogo.dono ? 'Voltar ao título' : 'Sair da sala', onclick: () => ctx.sai() }),
      ),
    )
    let convidado = JSON.stringify(ctx.sala.aberta)
    const atualiza = () => {
      const { partida, acontecimentos } = ctx.sala
      if (!partida) return
      cabeca.textContent = partida.etapa === 'fim' ? 'Fim da partida' : `Turno ${partida.turno}: ${ctx.nome(partida.vez)}`
      trilha.atualiza(partida)
      const comFoco = mesa.contains(document.activeElement) ? null : botoes
      botoes.replaceChildren(...acoes(ctx))
      mesa.replaceChildren(placar(ctx))
      vagas.replaceChildren(...lugares(ctx))
      espera.atualiza()
      if (JSON.stringify(ctx.sala.aberta) !== convidado) chamada.replaceChildren(...convite(ctx))
      convidado = JSON.stringify(ctx.sala.aberta)
      for (const a of acontecimentos) historia.prepend(el('li', { textContent: relata(a, ctx.nome) }))
      comFoco?.querySelector('button')?.focus()
    }
    atualiza()
    return { atualiza, desmonta: espera.desmonta }
  },
}
