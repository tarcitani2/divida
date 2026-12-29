import type { Tela } from '../../nucleo/tela.ts'
import { botao } from '../pecas/botao.ts'
import { criaLetreiro } from '../pecas/letreiro.ts'

export const tela: Tela = {
  id: 'titulo',
  monta(raiz, ctx) {
    const letreiro = criaLetreiro()
    const comeca = botao('Começar', () => ctx.navega('principal'), { autofocus: true })
    comeca.classList.add('convite')
    raiz.append(letreiro.raiz, comeca)
    return { desmonta: letreiro.desmonta }
  },
}
