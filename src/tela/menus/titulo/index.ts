import { espera } from '../../nucleo/ritmo.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { osAmigos } from '../../personagens/elenco.ts'
import { som } from '../../som/index.ts'
import { botao } from '../pecas/botao.ts'
import { criaLetreiro } from '../pecas/letreiro.ts'
import { abreEstreia } from './estreia.ts'
import { criaSegredo } from './segredo.ts'

export const tela: Tela = {
  id: 'titulo',
  monta(raiz, ctx) {
    const letreiro = criaLetreiro()
    const comeca = botao('Começar', () => ctx.navega('principal'), { autofocus: true })
    comeca.classList.add('convite')
    raiz.append(letreiro.raiz, comeca)
    let montada = true
    let estreia: ReturnType<typeof abreEstreia> | undefined
    const paraSegredo = criaSegredo(raiz, async () => {
      if (raiz.inert) return
      // já: um Enter colado no código não pode apertar o Começar, e o `inert` só tira o foco no quadro seguinte
      raiz.inert = true
      comeca.blur()
      await Promise.race([ctx.libera(), espera(3000)]) // sem resposta, a tela não pode ficar presa
      if (montada && osAmigos().length) {
        estreia = abreEstreia(osAmigos())
        await estreia.fim
        estreia = undefined
      }
      raiz.inert = false
      if (!montada) return
      som.musica('tema-titulo')
      comeca.focus()
    })
    return {
      desmonta() {
        montada = false
        paraSegredo()
        estreia?.fecha()
        letreiro.desmonta()
      },
    }
  },
}
