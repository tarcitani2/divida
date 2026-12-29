import { el } from '../../nucleo/elementos.ts'
import type { Contexto } from '../../nucleo/tela.ts'

/** Com três na chegada: quem quer encerrar, e o voto de quem joga nesta tela. */
export function votacao(ctx: Contexto): HTMLElement[] {
  const { partida, meus } = ctx.sala
  if (!partida?.votacao) return []
  const { votacao: votos, turno } = partida
  return [
    el(
      'section',
      { className: 'votacao', ariaLabel: 'Votação' },
      el('p', { textContent: `Encerrar a partida? ${votos.length} de ${partida.jogadores.length} querem. Passa com mais da metade.` }),
      ...meus.map((jogador) => {
        const quer = votos.includes(jogador)
        return el('button', {
          textContent: `${ctx.nome(jogador)}: ${quer ? 'quero encerrar' : 'quero continuar'}`,
          ariaPressed: String(quer),
          onclick: () => ctx.pede({ tipo: 'jogar', turno, acao: { tipo: 'votar', jogador, encerrar: !quer } }),
        })
      }),
    ),
  ]
}
