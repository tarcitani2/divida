import type { Plateia } from '../nucleo/conexao.ts'
import type { Contexto, Tela } from '../nucleo/tela.ts'

/** Único que troca de tela: desmonta a atual e monta a próxima. */
export function criaNavegador(raiz: HTMLElement, telas: Tela[]) {
  let atual: ReturnType<Tela['monta']>
  return {
    vai(id: string, ctx: Contexto) {
      const tela = telas.find((t) => t.id === id)
      if (!tela) throw new Error(`Tela "${id}" não existe`)
      if (atual) atual.desmonta?.()
      raiz.replaceChildren()
      raiz.dataset.tela = id
      const montada = tela.monta(raiz, ctx)
      if (raiz.dataset.tela !== id) return // a própria tela mandou para outra
      atual = montada
      raiz.querySelector<HTMLElement>('[autofocus]')?.focus()
    },
    plateia(p: Plateia) {
      if (atual) atual.plateia?.(p)
    },
    atualiza() {
      if (atual) atual.atualiza?.()
    },
  }
}
