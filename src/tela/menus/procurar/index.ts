import type { SalaAchada } from '../../../contratos/ponte.ts'
import { PROTOCOLO } from '../../../contratos/mensagens.ts'
import { el } from '../../nucleo/elementos.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { campo } from '../pecas/campo.ts'
import { enderecoDaSala } from './endereco.ts'

const estado = (s: SalaAchada) => {
  if (s.protocolo !== PROTOCOLO) return 'outra versão do jogo'
  if (s.comecou) return 'já começou'
  return s.temSenha ? 'com senha' : 'aberta'
}

export const tela: Tela = {
  id: 'procurar',
  monta(raiz, ctx) {
    const lista = el('div', { className: 'salas' })
    const mostra = (salas: SalaAchada[]) =>
      lista.replaceChildren(
        ...(salas.length ? [] : [el('p', { textContent: 'Nenhuma sala na rede ainda. A lista se atualiza sozinha; pela internet, use o código.' })]),
        ...salas.map((s) =>
          el('button', {
            className: s.comecou ? 'sala comecou' : 'sala',
            disabled: s.protocolo !== PROTOCOLO,
            textContent: `${s.nome}, de ${s.dono}: ${s.quantos} na sala, ${estado(s)}`,
            onclick: () => ctx.entraNaSala(`ws://${s.endereco}/ws`),
          }),
        ),
      )
    const codigo = campo('Código ou link', { required: true, autocomplete: 'off', autofocus: true })
    raiz.append(
      el('h1', { textContent: 'Procurar sala' }),
      ...(window.app ? [lista] : [el('p', { textContent: 'O navegador não enxerga as salas da rede. Use o código ou o link.' })]),
      el(
        'form',
        {
          onsubmit(e) {
            e.preventDefault()
            const url = enderecoDaSala(codigo.entrada.value)
            if (url) ctx.entraNaSala(url)
            else ctx.recado('Esse código não parece de uma sala.')
          },
        },
        codigo.raiz,
        el('div', { className: 'botoes' }, el('button', { textContent: 'Entrar' }), el('button', { type: 'button', textContent: 'Voltar', onclick: () => ctx.navega('titulo') })),
      ),
    )
    mostra([])
    return { desmonta: window.app?.procuraSalas(mostra) }
  },
}
