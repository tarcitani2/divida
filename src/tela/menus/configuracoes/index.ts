import { el } from '../../nucleo/elementos.ts'
import { mudaPreferencia, opcoesDe, preferencia, type Preferencia } from '../../nucleo/preferencias.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { som } from '../../som/index.ts'
import type { Canal } from '../../som/canais.ts'
import { botao, titulo, volta } from '../pecas/botao.ts'
import { opcoes } from '../pecas/opcoes.ts'

const VOLUMES = ['mudo', 'baixo', 'médio', 'alto', 'no talo'] as const
const CANAIS: [Canal, string][] = [['geral', 'Som'], ['musica', 'Música'], ['efeitos', 'Efeitos'], ['vozes', 'Vozes']]

export const tela: Tela = {
  id: 'configuracoes',
  monta(raiz, ctx) {
    const volumes = CANAIS.map(([canal, nome]) =>
      opcoes(nome, VOLUMES, VOLUMES[Math.round(som.volume(canal) * (VOLUMES.length - 1))]!, (v) => som.mudaVolume(canal, VOLUMES.indexOf(v) / (VOLUMES.length - 1))),
    )
    const escolha = <P extends Preferencia>(nome: string, p: P, depois: () => void) =>
      opcoes(nome, opcoesDe(p), preferencia(p), (v) => {
        mudaPreferencia(p, v)
        depois()
      })
    raiz.append(
      titulo('Configurações'),
      ...volumes,
      escolha('Loading', 'loading', () => {}),
      escolha('Letra', 'letra', ctx.formata),
      escolha('Formato da tela', 'formato', ctx.formata),
      escolha('Movimento', 'movimento', () => ctx.recado('O movimento muda na próxima vez que o jogo abrir.')),
      el(
        'div',
        { className: 'pe' },
        botao('Tela cheia', () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => ctx.recado('Aqui não dá para usar a tela cheia.'))),
        ...(ctx.jogo.dono ? [botao('Modo teste', () => ctx.pede({ tipo: 'ensaiar', ensaio: { tipo: 'comecar', quantos: 4 } }))] : []),
        botao('Rever a abertura', () => void ctx.abertura()),
        volta(() => ctx.navega('principal'), 'Voltar', { autofocus: true }),
      ),
    )
  },
}
