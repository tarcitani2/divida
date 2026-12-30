import { el } from '../../nucleo/elementos.ts'

/** Linha de escolha: a opção valendo é a mancha branca. */
export function opcoes<T extends string>(rotulo: string, lista: readonly T[], atual: T, aoMudar: (v: T) => void) {
  const botoes = lista.map((v) =>
    el('button', {
      type: 'button',
      className: 'opcao',
      textContent: v,
      ariaPressed: String(v === atual),
      onclick() {
        for (const b of botoes) b.ariaPressed = String(b.textContent === v)
        aoMudar(v)
      },
    }),
  )
  const grupo = el('div', { className: 'opcoes', role: 'group', ariaLabel: rotulo }, ...botoes)
  return el('div', { className: 'linha' }, el('span', { textContent: rotulo }), grupo)
}
