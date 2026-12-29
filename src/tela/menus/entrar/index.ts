import { el } from '../../nucleo/elementos.ts'
import { meuApelido } from '../../nucleo/memoria.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { botao, titulo, volta } from '../pecas/botao.ts'
import { campo } from '../pecas/campo.ts'

/** Porta de uma sala dos outros: apelido e senha. */
export const tela: Tela = {
  id: 'entrar',
  monta(raiz, ctx) {
    const apelido = campo('Seu apelido', { required: true, maxLength: 24, value: meuApelido(), autofocus: true })
    const senha = campo('Senha da sala', { type: 'password', maxLength: 40, autocomplete: 'off', required: true })
    raiz.append(
      titulo(ctx.jogo.sala ?? '(Dí)vida'),
      el(
        'form',
        {
          onsubmit(e) {
            e.preventDefault()
            ctx.apresenta(apelido.entrada.value, senha.entrada.value.trim())
          },
        },
        apelido.raiz,
        ...(ctx.jogo.temSenha ? [senha.raiz] : []),
        el('div', { className: 'pe' }, botao('Entrar', () => {}, { type: 'submit' }), volta(() => ctx.sai())),
      ),
    )
  },
}
