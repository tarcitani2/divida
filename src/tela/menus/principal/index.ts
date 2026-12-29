import { el } from '../../nucleo/elementos.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { janelaDeAtualizacao } from '../pecas/atualizacao.ts'
import { botao, titulo } from '../pecas/botao.ts'
import { janelaDaTurma } from '../pecas/turma.ts'

export const tela: Tela = {
  id: 'principal',
  monta(raiz, ctx) {
    let montada = true
    const { partida } = ctx.sala
    const emAndamento = partida && partida.etapa !== 'fim'
    const itens = [
      ...(partida
        ? [
            botao(emAndamento ? 'Continuar neste PC' : 'Ver último resultado', () => {
              ctx.pede({ tipo: 'retomar' })
              ctx.navega(emAndamento ? 'partida' : 'final')
            }),
          ]
        : []),
      botao('Criar sala', () => ctx.navega('criar')),
      botao('Procurar sala', () => ctx.navega('procurar')),
      botao('Jogar neste PC', () => {
        if (emAndamento && !confirm('A partida salva será trocada quando a nova começar. Continuar?')) return
        ctx.pede({ tipo: 'nova' })
        ctx.navega('escolha')
      }),
      ...(ctx.turma === 'trancada' ? [botao('Destrancar a turma', () => janelaDaTurma(ctx))] : []),
      botao('Configurações', () => ctx.navega('configuracoes')),
    ]
    itens[0]!.autofocus = true
    const marca = titulo('(Dí)vida')
    marca.classList.add('mini')
    raiz.append(
      marca,
      ...(ctx.jogo.alerta ? [el('p', { className: 'alerta', textContent: ctx.jogo.alerta })] : []),
      ...itens,
      el('p', { className: 'versao', textContent: `versão ${ctx.jogo.versao}` }),
    )
    // a resposta pode chegar depois de a pessoa já ter saído daqui: aí não abre
    const { app } = window
    void app?.procuraAtualizacao().then((v) => v && montada && janelaDeAtualizacao(app, v))
    return { desmonta: () => (montada = false) }
  },
}
