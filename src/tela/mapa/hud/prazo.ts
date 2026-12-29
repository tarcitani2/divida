import { el } from '../../nucleo/elementos.ts'
import type { Contexto } from '../../nucleo/tela.ts'

const AVISA = 15_000

/** Aviso dos últimos 15 segundos antes de o jogo jogar por quem sumiu. */
export function criaPrazo(ctx: Contexto) {
  const raiz = el('p', { className: 'prazo', hidden: true })
  let fim: number | null = null
  const mostra = () => {
    const falta = fim === null ? Infinity : fim - Date.now()
    raiz.hidden = falta > AVISA
    if (!raiz.hidden) raiz.textContent = `O jogo joga por ${ctx.nome(ctx.sala.partida!.vez)} em ${Math.max(0, Math.ceil(falta / 1000))} s.`
  }
  const relogio = setInterval(mostra, 500)
  return {
    raiz,
    atualiza() {
      const { prazo } = ctx.sala
      fim = prazo === null ? null : Date.now() + prazo
      mostra()
    },
    desmonta: () => clearInterval(relogio),
  }
}
