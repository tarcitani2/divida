import { el } from '../../nucleo/elementos.ts'
import type { Contexto } from '../../nucleo/tela.ts'

/** Quem está na sala, e quem ainda está pensando. O dono pode tirar alguém. */
export function gente(ctx: Contexto) {
  return el(
    'ul',
    { className: 'gente', ariaLabel: 'Na sala' },
    ...ctx.sala.pessoas.map((p) => {
      const texto = p.pegou.length ? p.pegou.map(ctx.nome).join(', ') : 'pensando…'
      const tira = ctx.jogo.dono && !p.dono
      return el(
        'li',
        {},
        `${p.apelido}${p.dono ? ' (dono)' : ''}: ${texto} `,
        ...(tira ? [el('button', { textContent: 'Tirar', ariaLabel: `Tirar ${p.apelido}`, onclick: () => ctx.pede({ tipo: 'tirar', pessoa: p.id }) })] : []),
      )
    }),
  )
}
