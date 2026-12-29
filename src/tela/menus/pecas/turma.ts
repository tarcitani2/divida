import { el } from '../../nucleo/elementos.ts'
import type { Contexto } from '../../nucleo/tela.ts'
import { campo } from './campo.ts'

/** Pede a senha do pacote dos amigos. Se abrir, a tela de título se refaz com eles. */
export function janelaDaTurma(ctx: Contexto) {
  const senha = campo('Senha da turma', { type: 'password', maxLength: 200, required: true, autocomplete: 'off', autofocus: true })
  const janela = el(
    'dialog',
    { onclose: () => janela.remove() },
    el('h2', { textContent: 'Destrancar a turma' }),
    el('p', { textContent: 'A frase que o dono do jogo passou. Este PC só pergunta uma vez.' }),
    el(
      'form',
      {
        onsubmit(e) {
          e.preventDefault()
          ctx.pede({ tipo: 'destrancar', senha: senha.entrada.value })
          ctx.recado('Abrindo o pacote…')
          janela.close()
        },
      },
      senha.raiz,
      el('div', { className: 'botoes' }, el('button', { textContent: 'Destrancar' }), el('button', { type: 'button' as const, textContent: 'Agora não', onclick: () => janela.close() })),
    ),
  )
  document.body.append(janela)
  janela.showModal()
}
