import { el } from '../../nucleo/elementos.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { janelaDeAtualizacao } from '../pecas/atualizacao.ts'

export const tela: Tela = {
  id: 'titulo',
  monta(raiz, ctx) {
    let montada = true
    const { partida } = ctx.sala
    const emAndamento = partida && partida.etapa !== 'fim'
    const nova = el('button', {
      textContent: 'Nova partida',
      autofocus: !partida,
      onclick() {
        if (!emAndamento || confirm('A partida salva será trocada quando a nova começar. Continuar?')) ctx.navega('escolha')
      },
    })
    const continua = el('button', {
      textContent: emAndamento ? 'Continuar partida' : 'Ver último resultado',
      autofocus: true,
      onclick: () => ctx.navega(emAndamento ? 'partida' : 'final'),
    })
    raiz.append(
      el('h1', { textContent: '(Dí)vida' }),
      ...(ctx.jogo.alerta ? [el('p', { className: 'alerta', textContent: ctx.jogo.alerta })] : []),
      el('div', { className: 'botoes' }, ...(partida ? [continua] : []), nova),
      el('p', { className: 'versao', textContent: `Versão ${ctx.jogo.versao}` }),
    )
    // a resposta pode chegar depois de a pessoa já ter entrado na partida: aí não abre
    const { app } = window
    void app?.procuraAtualizacao().then((v) => v && montada && janelaDeAtualizacao(app, v))
    return { desmonta: () => (montada = false) }
  },
}
