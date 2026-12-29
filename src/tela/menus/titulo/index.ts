import { el } from '../../nucleo/elementos.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { janelaDaTurma } from '../pecas/turma.ts'
import { janelaDeAtualizacao } from '../pecas/atualizacao.ts'

export const tela: Tela = {
  id: 'titulo',
  monta(raiz, ctx) {
    let montada = true
    const { partida } = ctx.sala
    const emAndamento = partida && partida.etapa !== 'fim'
    const botao = (textContent: string, onclick: () => void) => el('button', { textContent, onclick })
    const botoes = [
      botao('Criar sala', () => ctx.navega('criar')),
      botao('Procurar sala', () => ctx.navega('procurar')),
      botao('Jogar neste PC', () => {
        if (emAndamento && !confirm('A partida salva será trocada quando a nova começar. Continuar?')) return
        ctx.pede({ tipo: 'nova' })
        ctx.navega('escolha')
      }),
    ]
    if (partida)
      botoes.unshift(
        botao(emAndamento ? 'Continuar neste PC' : 'Ver último resultado', () => {
          ctx.pede({ tipo: 'retomar' })
          ctx.navega(emAndamento ? 'partida' : 'final')
        }),
      )
    if (ctx.turma === 'trancada') botoes.push(botao('Destrancar a turma', () => janelaDaTurma(ctx)))
    botoes[0]!.autofocus = true
    raiz.append(
      el('h1', { textContent: '(Dí)vida' }),
      ...(ctx.jogo.alerta ? [el('p', { className: 'alerta', textContent: ctx.jogo.alerta })] : []),
      el('div', { className: 'botoes' }, ...botoes),
      el('p', { className: 'versao', textContent: `Versão ${ctx.jogo.versao}` }),
    )
    // a resposta pode chegar depois de a pessoa já ter entrado na partida: aí não abre
    const { app } = window
    void app?.procuraAtualizacao().then((v) => v && montada && janelaDeAtualizacao(app, v))
    return { desmonta: () => (montada = false) }
  },
}
