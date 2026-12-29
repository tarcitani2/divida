import { el } from '../../nucleo/elementos.ts'
import type { Contexto } from '../../nucleo/tela.ts'

/** Volta de quem perdeu a chave: a pessoa pede o lugar, o dono confirma. */
export function lugares(ctx: Contexto): HTMLElement[] {
  const { sala, jogo } = ctx
  if (!sala.aberta) return []
  const vagos = sala.lugares.filter((l) => !l.conectado)
  const pede =
    sala.meus.length || !vagos.length
      ? []
      : [
          el('p', { textContent: 'Você está só assistindo. Já jogava nesta partida? Escolha quem você era:' }),
          el('div', { className: 'botoes' }, ...vagos.map((l) => el('button', { textContent: `${ctx.nome(l.jogador)} (${l.apelido})`, onclick: () => ctx.pede({ tipo: 'reivindicar', jogador: l.jogador }) }))),
        ]
  const responde = jogo.dono
    ? sala.pedidos.map((p) =>
        el(
          'p',
          { className: 'alerta' },
          `${p.apelido} diz que é ${ctx.nome(p.jogador)}. `,
          ...[true, false].map((aceita) => el('button', { textContent: aceita ? 'Confirmar' : 'Recusar', onclick: () => ctx.pede({ tipo: 'responder', pessoa: p.pessoa, aceita }) })),
        ),
      )
    : []
  return [...pede, ...responde]
}
