import type { Tela } from '../nucleo/tela.ts'
import { comCor, el } from '../nucleo/elementos.ts'
import { pecasDoPalco } from '../nucleo/arte.ts'
import { abreQuadro } from '../nucleo/quadro.ts'
import { calmo } from '../nucleo/ritmo.ts'
import { reais } from '../nucleo/texto.ts'
import { vestuario } from '../personagens/elenco.ts'
import { criaRetrato } from '../personagens/retrato.ts'
import { abreCerimonia, PLACAR } from './cerimonia.ts'
import { provoca } from './falas.ts'
import { criaRoteiro } from './roteiro.ts'
import './final.css'

export const tela: Tela = {
  id: 'final',
  monta(raiz, ctx) {
    const resultado = ctx.sala.partida?.resultado
    if (!resultado) return ctx.sai()
    const roteiro = criaRoteiro(resultado)
    const fundo = el('div', { className: 'cerimonia' })
    const camada = el('div', { className: 'falas' })
    // o placar só entra depois do vencedor: nada pode entregar o resultado antes
    const botoes = el(
      'div',
      { className: 'botoes' },
      ...(ctx.sala.ensaio
        ? [el('button', { textContent: 'Testar mais', onclick: () => ctx.pede({ tipo: 'ensaiar', ensaio: { tipo: 'comecar', quantos: resultado.length } }) })]
        : ctx.jogo.dono
          ? [el('button', { textContent: 'Jogar de novo', onclick: () => (ctx.pede({ tipo: 'nova' }), ctx.navega('escolha')) })]
          : []),
      el('button', { textContent: ctx.jogo.dono ? 'Voltar ao menu' : 'Sair da sala', onclick: () => ctx.sai() }),
    )
    const placar = el(
      'section',
      { className: 'placar-final', hidden: true, ariaLabel: 'Placar final' },
      el(
        'ol',
        {},
        ...resultado.map((r) =>
          comCor(el('li', {}, el('span', { textContent: `${r.lugar}º` }), criaRetrato(r.jogador, r.lugar === 1 ? 'riso' : 'sorriso').raiz, el('span', { textContent: ctx.nome(r.jogador) }), el('b', { textContent: reais(r.patrimonio) }), el('small', { textContent: r.divida ? `deve ${reais(r.divida)}` : '' })), ctx.cor(r.jogador)),
        ),
      ),
      botoes,
    )
    raiz.append(fundo, camada, placar)

    let montada = true
    let app: Awaited<ReturnType<typeof abreQuadro>> | undefined
    let cerimonia: ReturnType<typeof abreCerimonia> | undefined
    const falas = provoca(roteiro, resultado)
    let proxima = falas.next().value
    const mostraPlacar = () => {
      if (!placar.hidden) return
      placar.hidden = false
      placar.querySelector('button')?.focus()
    }
    const relogio = setInterval(() => {
      const t = cerimonia?.tempo() ?? 0
      if (t > roteiro.fim + PLACAR) {
        mostraPlacar()
        placar.style.setProperty('--piso', `${cerimonia!.piso()}px`)
      }
      while (proxima && t >= proxima.quando) {
        const { quem, texto, quando } = proxima
        proxima = falas.next().value
        if (t - quando > 0.6 || !cerimonia) continue
        const { x, y } = cerimonia.cabeca(quem)
        const balao = comCor(el('p', { className: 'fala', textContent: texto }), ctx.cor(quem))
        balao.style.left = `${x}px`
        balao.style.top = `${y}px`
        camada.append(balao)
        setTimeout(() => balao.remove(), 2200)
      }
    }, 100)
    // no mesmo PC, uma tecla pula; no online, só se todos apertarem
    const pula = (e: Event) => {
      if (!placar.hidden || (e instanceof KeyboardEvent && (e.repeat || e.key === 'Tab'))) return
      if (ctx.sala.aberta) {
        ctx.pede({ tipo: 'pular' })
        ctx.recado('Se todos apertarem, a cerimônia vai direto para a festa.')
      } else cerimonia?.pula()
    }
    addEventListener('keydown', pula)
    fundo.addEventListener('pointerdown', pula)

    const abre = async () => {
      const [quadro, peca, textura] = await Promise.all([abreQuadro(fundo, 'Cerimônia final no palco'), pecasDoPalco(), vestuario(resultado.map((r) => r.jogador))])
      if (!montada) return quadro.destroy({ removeView: true }, { children: true })
      app = quadro
      cerimonia = abreCerimonia(app, peca, textura, resultado, roteiro)
      if (calmo) cerimonia.pula()
    }
    void abre().catch((erro) => {
      console.error(erro)
      mostraPlacar() // sem desenho, o resultado ainda aparece
    })
    return {
      plateia: (p) => p.pulou && cerimonia?.pula(),
      desmonta() {
        montada = false
        clearInterval(relogio)
        removeEventListener('keydown', pula)
        app?.destroy({ removeView: true }, { children: true })
      },
    }
  },
}
