import type { Minigame, Plateia } from '../nucleo/conexao.ts'
import type { Contexto, Tela } from '../nucleo/tela.ts'

/** Único que troca de tela: desmonta a atual, toca o loading e monta a próxima. */
export function criaNavegador(raiz: HTMLElement, telas: Tela[], loading: { espera(semente?: number): Promise<void> }, aoTrocar: (id: string) => void) {
  let atual: ReturnType<Tela['monta']>
  let pedido = 0
  return {
    async vai(id: string, ctx: Contexto, semente?: number) {
      const tela = telas.find((t) => t.id === id)
      if (!tela) throw new Error(`Tela "${id}" não existe`)
      const meu = ++pedido
      if (atual) atual.desmonta?.()
      atual = undefined
      raiz.replaceChildren()
      raiz.dataset.tela = id
      aoTrocar(id)
      if (tela.loading) await loading.espera(semente)
      if (meu !== pedido) return // mudou de ideia durante a piada
      const montada = tela.monta(raiz, ctx)
      if (meu !== pedido) return // a própria tela mandou para outra
      atual = montada
      raiz.scrollTop = 0
      raiz.querySelector<HTMLElement>('[autofocus]')?.focus({ preventScroll: true })
    },
    plateia(p: Plateia) {
      if (atual) atual.plateia?.(p)
    },
    brinca(m: Minigame) {
      if (atual) atual.brinca?.(m)
    },
    atualiza() {
      if (atual) atual.atualiza?.()
    },
  }
}
