import { convite } from '../../nucleo/convite.ts'
import { el } from '../../nucleo/elementos.ts'
import type { Contexto } from '../../nucleo/tela.ts'
import { som } from '../../som/index.ts'

/** Janela de pausa: convite, o que aconteceu e a saída. A partida dos outros continua. */
export function criaPausa(ctx: Contexto) {
  const chamada = el('div')
  const historia = el('ol', { className: 'historia', reversed: true })
  // começa escondido: uma lista vazia parece defeito
  const relato = el('section', { hidden: true }, el('h3', { textContent: 'O que aconteceu' }), historia)
  const mudo = el('button', { onclick: () => (som.cala(!som.mudo()), diz()) })
  const diz = () => void (mudo.textContent = som.mudo() ? 'Ligar o som' : 'Desligar o som')
  diz()
  const janela = el(
    'dialog',
    { className: 'pausa' },
    el('h2', { textContent: 'Pausa' }),
    el(
      'div',
      { className: 'botoes' },
      el('button', { textContent: 'Continuar', autofocus: true, onclick: () => janela.close() }),
      mudo,
      el('button', { textContent: ctx.jogo.dono ? 'Voltar ao menu' : 'Sair da sala', onclick: () => (janela.close(), ctx.sai()) }),
    ),
    chamada,
    relato,
  )
  return {
    janela,
    botao: el('button', { className: 'abre-pausa', ariaLabel: 'Pausa', textContent: 'II', onclick: () => (chamada.replaceChildren(...convite(ctx)), janela.showModal()) }),
    anota(texto: string) {
      relato.hidden = false
      historia.prepend(el('li', { textContent: texto }))
    },
  }
}
