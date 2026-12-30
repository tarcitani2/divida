import type { Acontecimento, Visao } from '../contratos/partida.ts'
import type { Minigame, Plateia, Sala } from './nucleo/conexao.ts'
import { pecasDoPalco } from './nucleo/arte.ts'
import { el } from './nucleo/elementos.ts'
import { abreQuadro } from './nucleo/quadro.ts'
import type { Tela } from './nucleo/tela.ts'
import { passos } from './mapa/caminho.ts'
import { abreCena } from './mapa/cena.ts'
import { criaCartaz } from './mapa/hud/cartaz.ts'
import { criaEscolhas } from './mapa/hud/escolhas.ts'
import { lugares } from './mapa/hud/lugares.ts'
import { criaMinimapa } from './mapa/hud/minimapa.ts'
import { criaPausa } from './mapa/hud/pausa.ts'
import { criaPrazo } from './mapa/hud/prazo.ts'
import { criaRoleta } from './mapa/hud/roleta.ts'
import { criaVaral } from './mapa/hud/varal.ts'
import { criaVez } from './mapa/hud/vez.ts'
import { votacao } from './mapa/hud/votacao.ts'
import { CHEGADA, lugarDa, zonaDe } from './mapa/ilha.ts'
import { relata } from './mapa/relato.ts'
import { criaTeclado } from './nucleo/teclado.ts'
import './mapa/hud/hud.css'
import { criaPainelDeTeste } from './ensaio.ts'
import { abreMinigame } from './minigames/index.ts'
import { abrePalco, type Ato } from './palco/palco.ts'
import { criaTorcida } from './palco/torcida.ts'
import './palco/palco.css'
import { som } from './som/index.ts'
import { comSinal, reais } from './nucleo/texto.ts'
import { vestuario } from './personagens/elenco.ts'
import { timbre } from './personagens/jeitos.ts'

/** Estes têm animação própria; o resto vai para o cartaz. */
const ANIMADOS = ['ordem', 'girou', 'andou', 'escolheu', 'chegou', 'fim']

export const tela: Tela = {
  id: 'partida',
  loading: true,
  monta(raiz, ctx) {
    const jogar = (acao: { tipo: 'girar' } | { tipo: 'escolher'; opcao: string }) => {
      libera(null)
      ctx.pede({ tipo: 'jogar', turno: ctx.sala.partida!.turno, acao })
    }
    const fundo = el('div', { className: 'mapa' })
    const frente = el('div', { className: 'palco' })
    const torcida = criaTorcida(
      (qual) => {
        som.toca(qual)
        ctx.pede({ tipo: 'grita', qual })
      },
      () => (palco?.encerra(), ctx.pede({ tipo: 'pular' })))
    const varal = criaVaral(ctx)
    const vez = criaVez(ctx)
    const roleta = criaRoleta(() => jogar({ tipo: 'girar' }))
    const escolhas = criaEscolhas((opcao) => jogar({ tipo: 'escolher', opcao }))
    const minimapa = criaMinimapa(ctx.cor, (tudo) => cena?.mostraTudo(tudo))
    const prazo = criaPrazo(ctx)
    const cartaz = criaCartaz(ctx)
    const pausa = criaPausa(ctx)
    const teste = criaPainelDeTeste(ctx)
    const contaTurno = el('p', { className: 'rodada' })
    const avisos = el('div', { className: 'avisos' })
    const resultado = el('button', { className: 'placa', textContent: 'Ver resultado', hidden: true, onclick: () => ctx.navega('final') })
    const hud = el('div', { className: 'hud' }, varal.raiz, contaTurno, pausa.botao, teste.botao, avisos, vez.raiz, escolhas.raiz, resultado, minimapa.raiz, roleta.raiz, prazo.raiz, cartaz.raiz)
    frente.append(torcida.raiz)
    raiz.append(fundo, hud, frente, pausa.janela, teste.janela)
    const soltaTeclado = criaTeclado({ ' ': roleta.raiz, m: minimapa.raiz, escape: pausa.botao, t: teste.botao, ...torcida.teclas }, escolhas.raiz)

    let app: Awaited<ReturnType<typeof abreQuadro>> | undefined
    let cena: Awaited<ReturnType<typeof abreCena>> | undefined
    let palco: ReturnType<typeof abrePalco> | undefined
    let brincadeira: ReturnType<typeof abreMinigame> | undefined
    /** o minigame em andamento, como o servidor contou por último */
    let rodada: Minigame | null = null
    let peca: Awaited<ReturnType<typeof pecasDoPalco>>
    let textura: Awaited<ReturnType<typeof vestuario>>
    let montada = true
    /** o que está na tela; o servidor pode já estar adiante */
    let visto: Visao | undefined
    let fila = Promise.resolve()
    /** o final pode chegar antes de a cena abrir aqui */
    let decidido: Plateia | null = null
    let naFila = 0

    /** Só quem está na vez ganha botão, e só depois de a animação acabar. */
    const libera = (p: Visao | null) => {
      const minha = p && ctx.sala.meus.includes(p.vez)
      if (minha) som.toca(p.pergunta ? 'amigo-pensa' : 'vinheta-vez', { timbre: timbre(p.vez) })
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
    /** A casa de Sorte sobe ao palco. O HUD sai de cena até a cortina reabrir. */
    const encena = async (ato: Ato, p: Visao) => {
      if (!app || document.hidden) return
      const jogadores = p.jogadores.map((j) => j.id)
      const { meus } = ctx.sala
      hud.classList.add('em-cena')
      torcida.conta(0, 0)
      torcida.mostra(false, meus.includes(ato.jogador))
      palco = abrePalco({ app, camada: frente, peca, textura, cor: ctx.cor, jogadores, ato, objeto: objetoDe(ato.jogador), semente: p.turno, aoCobrir: (sim) => cena?.aparece(!sim), aoComecar: () => torcida.mostra(meus.some((id) => id !== ato.jogador), meus.includes(ato.jogador)), aoVirar: torcida.recolhe })
      const pronto = decidido as Plateia | null
      if (pronto?.final) palco.decide(pronto.final, pronto.pulou)
      await palco.pronta
      palco.desmonta()
      palco = undefined
      torcida.esconde()
      hud.classList.remove('em-cena')
    }
    /** A mesa inteira joga. Só termina quando os prêmios saem. */
    const brinca = async () => {
      if (!app || !rodada || rodada.fase === 'acabou' || ctx.sala.partida?.etapa !== 'minigame') return
      hud.classList.add('em-cena')
      brincadeira = abreMinigame({ app, camada: frente, ctx, peca, textura, objeto: objetoDe, rodada, aoCobrir: (sim) => cena?.aparece(!sim) })
      await brincadeira.pronta
      brincadeira.desmonta()
      brincadeira = undefined
      hud.classList.remove('em-cena')
    }
    const objetoDe = (id: string) => {
      const p = profissao(ctx.sala.partida?.jogadores.find((j) => j.id === id)?.profissao)
      return p ? peca(p.objeto) : null
    }
    const profissao = (id: string | null | undefined) => ctx.jogo.profissoes.find((x) => x.id === id)
    /** O que sobe ao palco desta vez, se algo subir. */
    const atoDe = (lista: Acontecimento[]): Ato | undefined => {
      for (const a of lista) {
        if (a.tipo === 'situacao') {
          const virou = lista.some((x) => x.tipo === 'dinheiro' && x.motivo === 'reviravolta')
          return { ...a, resultado: comSinal(a.valor), vinheta: virou ? 'vinheta-reviravolta' : a.valor < 0 ? 'vinheta-perdeu' : 'vinheta-ganhou' }
        }
        if (a.tipo !== 'profissao') continue
        const p = profissao(a.profissao)!
        return { jogador: a.jogador, titulo: p.nome, fala: p.fala, valor: p.salario, presente: true, vinheta: 'vinheta-profissao', resultado: `Salário ${reais(p.salario)}`, cena: a.cena }
      }
    }
    const mostra = (p: Visao) => {
      som.zona(zonaDe(p.jogadores.find((j) => j.id === p.vez)!))
      som.musica('mapa')
      cena?.arruma(p)
      varal.atualiza()
      vez.atualiza(p)
      minimapa.atualiza(p)
      contaTurno.textContent = `Turno ${p.turno}`
    }
    const toca = async ({ partida, acontecimentos }: Sala) => {
      if (!montada || !partida) return
      for (const a of acontecimentos) pausa.anota(relata(a, ctx))
      // atrasou, ou acabou de entrar: mostra o estado sem encenar
      if (visto && naFila < 3) {
        libera(null)
        if (acontecimentos.some((a) => a.tipo === 'girou')) minimapa.fecha()
        for (const a of acontecimentos) await anima(a)
        const contar = acontecimentos.filter((a) => !ANIMADOS.includes(a.tipo))
        const ato = atoDe(acontecimentos)
        if (ato) await encena(ato, partida)
        const doMinigame = contar.some((a) => a.tipo === 'dinheiro' && a.motivo === 'minigame')
        for (const a of contar)
          if (a.tipo === 'dinheiro') {
            if (!ato && !doMinigame) som.toca(a.valor < 0 ? 'dinheiro-perde' : a.valor >= 800 ? 'dinheiro-muito' : 'dinheiro-pouco')
            varal.reage(a.jogador, a.valor)
            cena?.reage(a.jogador, a.valor)
          }
        const resto = ato || doMinigame ? contar.filter((a) => a.tipo === 'emprestimo' || a.tipo === 'profissao') : contar
        if (resto.length) await cartaz.mostra(resto)
      }
      const chegando = !visto
      visto = partida
      if (!montada) return
      mostra(partida)
      // no modo teste, a ordem não interessa: vai direto ao que foi pedido
      if (chegando && !ctx.sala.ensaio) for (const a of acontecimentos) if (a.tipo === 'ordem') await cartaz.ordem(a.ordem)
      if (partida.etapa === 'minigame') await brinca()
      else if (naFila === 1) libera(partida)
    }
    const atualiza = () => {
      const { sala } = ctx
      if (atoDe(sala.acontecimentos)) decidido = null
      if (sala.partida?.etapa !== 'minigame') brincadeira?.encerra()
      prazo.atualiza()
      avisos.replaceChildren(...votacao(ctx), ...lugares(ctx))
      naFila++
      fila = fila.then(() => toca(sala)).catch((erro) => console.error(erro)).finally(() => naFila--)
    }
    libera(null)
    const abre = async () => {
      const quadro = await abreQuadro(fundo, 'Mapa da ilha com a trilha e a turma')
      if (!montada) return quadro.destroy({ removeView: true }, { children: true })
      app = quadro
      ;[textura, peca] = await Promise.all([vestuario(ctx.sala.partida!.jogadores.map((j) => j.id)), pecasDoPalco()])
      cena = await abreCena(app, textura, objetoDe)
    }
    fila = abre()
    atualiza()
    return {
      atualiza,
      plateia(aviso) {
        torcida.conta(aviso.zoeira, aviso.ajuda)
        if (aviso.jogador && aviso.qual) palco?.toque(aviso.jogador, aviso.qual)
        if (!aviso.final) return
        decidido = aviso
        palco?.decide(aviso.final, aviso.pulou)
      },
      brinca(m) {
        rodada = m
        if (brincadeira) brincadeira.conta(m)
        // chegou no meio, ou o aviso veio depois da sala
        else if (naFila === 0) {
          naFila++
          fila = fila.then(brinca).catch((erro) => console.error(erro)).finally(() => naFila--)
        }
      },
      desmonta() {
        montada = false
        soltaTeclado()
        prazo.desmonta()
        roleta.desmonta()
        palco?.desmonta()
        brincadeira?.desmonta()
        app?.destroy({ removeView: true }, { children: true })
      },
    }
  },
}
