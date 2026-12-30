import type { Acontecimento } from '../contratos/partida.ts'
import { TEMPOS } from '../contratos/tempos.ts'

/** Quanto a tela leva para contar o que aconteceu: ninguém perde tempo de jogar vendo a animação. */
export function duracao(lista: Acontecimento[]) {
  const ordem = lista.find((a) => a.tipo === 'ordem')
  const depois = lista.some((a) => a.tipo === 'situacao' || a.tipo === 'profissao')
    ? TEMPOS.fecha + TEMPOS.monta + TEMPOS.plateia + TEMPOS.resultado + TEMPOS.volta
    : lista.some((a) => a.tipo === 'dinheiro' && a.motivo === 'minigame') ? TEMPOS.placar : ordem || lista.some((a) => a.tipo === 'dinheiro') ? TEMPOS.cartaz : 0
  return ateACena(lista) + (ordem ? TEMPOS.loading + ordem.ordem.length * TEMPOS.nomeDaOrdem : 0) + depois
}
/** Da roleta até o peão parar. */
export function ateACena(lista: Acontecimento[]) {
  const girou = lista.find((a) => a.tipo === 'girou')
  return girou ? TEMPOS.giro + girou.valor * TEMPOS.passo : 0
}
