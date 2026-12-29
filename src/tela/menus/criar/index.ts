import { el } from '../../nucleo/elementos.ts'
import { meuApelido } from '../../nucleo/memoria.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { campo } from '../pecas/campo.ts'

export const tela: Tela = {
  id: 'criar',
  monta(raiz, ctx) {
    const { partida } = ctx.sala
    const apelido = campo('Seu apelido', { required: true, maxLength: 24, value: meuApelido(), autofocus: true })
    const nome = campo('Nome da sala', { required: true, maxLength: 24, value: 'Noite da dívida' })
    const senha = campo('Senha', { maxLength: 40, autocomplete: 'off' })
    const continua = campo('Continuar a partida salva', { type: 'checkbox', checked: true })
    const salva = partida && partida.etapa !== 'fim'
    raiz.append(
      el('h1', { textContent: 'Criar sala' }),
      el(
        'form',
        {
          onsubmit(e) {
            e.preventDefault()
            const retoma = salva && continua.entrada.checked
            ctx.apresenta(apelido.entrada.value, '')
            ctx.pede({ tipo: 'abrir', nome: nome.entrada.value, senha: senha.entrada.value.trim() })
            ctx.pede({ tipo: retoma ? 'retomar' : 'nova' })
            ctx.navega(retoma ? 'partida' : 'escolha')
          },
        },
        apelido.raiz,
        nome.raiz,
        senha.raiz,
        el('p', { textContent: 'Sem senha, só dá para jogar na mesma rede. Para mandar o link pela internet, escolha uma.' }),
        ...(salva ? [continua.raiz] : []),
        el('p', { textContent: 'Na primeira vez, o Windows pergunta se o jogo pode usar a rede. Permita, senão ninguém consegue entrar.' }),
        el('div', { className: 'botoes' }, el('button', { textContent: 'Abrir a sala' }), el('button', { type: 'button', textContent: 'Voltar', onclick: () => ctx.navega('titulo') })),
      ),
    )
  },
}
