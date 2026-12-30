import { el } from '../../nucleo/elementos.ts'
import { botao, titulo } from '../pecas/botao.ts'
import type { Tela } from '../../nucleo/tela.ts'

/** Fora da sala, no navegador: não há para onde voltar além de entrar de novo. */
export const tela: Tela = {
  id: 'fora',
  monta(raiz) {
    raiz.append(
      titulo('(Dí)vida'),
      el('p', { textContent: 'Você está fora da sala.' }),
      botao('Entrar de novo', () => location.reload(), { autofocus: true }),
    )
  },
}
