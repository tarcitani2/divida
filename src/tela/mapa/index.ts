import type { Acontecimento, Visao } from '../../contratos/partida.ts'
import type { Sala } from '../nucleo/conexao.ts'
import { el } from '../nucleo/elementos.ts'
import type { Tela } from '../nucleo/tela.ts'
import { passos } from './caminho.ts'
import { abreCena } from './cena.ts'
import { criaCartaz } from './hud/cartaz.ts'
import { criaEscolhas } from './hud/escolhas.ts'
import { lugares } from './hud/lugares.ts'
import { criaMinimapa } from './hud/minimapa.ts'
import { criaPausa } from './hud/pausa.ts'
import { criaPrazo } from './hud/prazo.ts'
import { criaRoleta } from './hud/roleta.ts'
import { criaVaral } from './hud/varal.ts'
import { criaVez } from './hud/vez.ts'
import { votacao } from './hud/votacao.ts'
import { CHEGADA, lugarDa } from './ilha.ts'
import { relata } from './relato.ts'
import { criaTeclado } from './teclado.ts'
import './hud/hud.css'

/** Estes têm animação própria; o resto vai para o cartaz. */
const ANIMADOS = ['ordem', 'girou', 'andou', 'escolheu', 'chegou', 'fim']

export const tela: Tela = {
  id: 'partida',
  monta(raiz, ctx) {
    const jogar = (acao: { tipo: 'girar' } | { tipo: 'escolher'; opcao: string }) => {
      libera(null)
      ctx.pede({ tipo: 'jogar', turno: ctx.sala.partida!.turno, acao })
    }
    const palco = el('div', { className: 'mapa' })
    const varal = criaVaral(ctx)
    const vez = criaVez(ctx)
    const roleta = criaRoleta(() => jogar({ tipo: 'girar' }))
    const escolhas = criaEscolhas((opcao) => jogar({ tipo: 'escolher', opcao }))
    const minimapa = criaMinimapa(ctx.cor, (tudo) => cena?.mostraTudo(tudo))
    const prazo = criaPrazo(ctx)
    const cartaz = criaCartaz(ctx)
    const pausa = criaPausa(ctx)
    const rodada = el('p', { className: 'rodada' })
    const avisos = el('div', { className: 'avisos' })
    const resultado = el('button', { className: 'placa', textContent: 'Ver resultado', hidden: true, onclick: () => ctx.navega('final') })
    raiz.append(
      palco,
      el('div', { className: 'hud' }, varal.raiz, rodada, pausa.botao, avisos, vez.raiz, escolhas.raiz, resultado, minimapa.raiz, roleta.raiz, prazo.raiz, cartaz.raiz),
      pausa.janela,
    )
    const soltaTeclado = criaTeclado({ ' ': roleta.raiz, m: minimapa.raiz, escape: pausa.botao }, escolhas.raiz)

    let cena: Awaited<ReturnType<typeof abreCena>> | undefined
    let montada = true
    /** o que está na tela; o servidor pode já estar adiante */
    let visto: Visao | undefined
    let fila = Promise.resolve()
    let naFila = 0

    /** Só quem está na vez ganha botão, e só depois de a animação acabar. */
    const libera = (p: Visao | null) => {
      const minha = p && ctx.sala.meus.includes(p.vez)
      roleta.libera(!!minha && p.etapa === 'girar')
      escolhas.mostra(minha ? p : null)
      resultado.hidden = p?.etapa !== 'fim'
    }
    const anima = async (a: Acontecimento) => {
      if (a.tipo === 'ordem') await cartaz.ordem(a.ordem)
      else if (a.tipo === 'girou') await roleta.gira(a.valor)
      else if (a.tipo === 'andou' || a.tipo === 'chegou') {
        const de = visto!.jogadores.find((j) => j.id === a.jogador)!.posicao
        const casas = a.tipo === 'andou' ? passos(ctx.jogo.mapa, de, a.posicao).map(lugarDa) : [CHEGADA]
        await cena?.anda(a.jogador, casas)
      }
    }
    const mostra = (p: Visao) => {
      cena?.arruma(p)
      varal.atualiza()
      vez.atualiza(p)
      minimapa.atualiza(p)
      rodada.textContent = `Turno ${p.turno}`
    }
    const toca = async ({ partida, acontecimentos }: Sala) => {
      if (!montada || !partida) return
      for (const a of acontecimentos) pausa.anota(relata(a, ctx.nome))
      // atrasou, ou acabou de entrar: mostra o estado sem encenar
      if (visto && naFila < 3) {
        libera(null)
        if (acontecimentos.some((a) => a.tipo === 'girou')) minimapa.fecha()
        for (const a of acontecimentos) await anima(a)
        const contar = acontecimentos.filter((a) => !ANIMADOS.includes(a.tipo))
        for (const a of contar)
          if (a.tipo === 'dinheiro') {
            varal.reage(a.jogador, a.valor)
            cena?.reage(a.jogador, a.valor)
          }
        if (contar.length) await cartaz.mostra(contar)
      }
      const chegando = !visto
      visto = partida
      if (!montada) return
      mostra(partida)
      if (chegando) for (const a of acontecimentos) if (a.tipo === 'ordem') await cartaz.ordem(a.ordem)
      if (naFila === 1) libera(partida)
    }
    const atualiza = () => {
      const { sala } = ctx
      prazo.atualiza()
      avisos.replaceChildren(...votacao(ctx), ...lugares(ctx))
      naFila++
      fila = fila.then(() => toca(sala)).catch((erro) => console.error(erro)).finally(() => naFila--)
    }
    libera(null)
    fila = abreCena(palco, ctx.sala.partida!.jogadores.map((j) => j.id)).then((c) => {
      if (montada) cena = c
      else c.desmonta()
    })
    atualiza()
    return {
      atualiza,
      desmonta() {
        montada = false
        soltaTeclado()
        prazo.desmonta()
        roleta.desmonta()
        cena?.desmonta()
      },
    }
  },
}
