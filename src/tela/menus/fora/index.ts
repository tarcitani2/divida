import { el } from '../../nucleo/elementos.ts'
import type { Tela } from '../../nucleo/tela.ts'

/** Fora da sala, no navegador: não há para onde voltar além de entrar de novo. */
export const tela: Tela = {
  id: 'fora',
  monta(raiz) {
    raiz.append(
      el('h1', { textContent: '(Dí)vida' }),
      el('p', { textContent: 'Você está fora da sala.' }),
      el('div', { className: 'botoes' }, el('button', { textContent: 'Entrar de novo', autofocus: true, onclick: () => location.reload() })),
    )
  },
}
