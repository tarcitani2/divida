import { convite } from '../../nucleo/convite.ts'
import { comCor, el } from '../../nucleo/elementos.ts'
import type { Tela } from '../../nucleo/tela.ts'
import { elenco } from '../../personagens/elenco.ts'
import { criaRetrato } from '../../personagens/retrato.ts'
import { gente } from './gente.ts'

export const tela: Tela = {
  id: 'escolha',
  monta(raiz, ctx) {
    const olha = (personagem: string | null) => () => ctx.sala.aberta && ctx.pede({ tipo: 'olhar', personagem })
    const botoes = elenco().map(({ id, nome, cor }) => {
      const marca = el('small')
      const b = el(
        'button',
        {
          className: 'personagem',
          onclick: () => ctx.pede({ tipo: b.ariaPressed === 'true' ? 'soltar' : 'pegar', personagem: id }),
          onmouseenter: olha(id),
          onfocus: olha(id),
        },
        criaRetrato(id).raiz,
        nome,
        marca,
      )
      comCor(b, cor)
      return { id, b, marca }
    })
    const chamada = el('div')
    const mesa = el('div')
    const comecar = el('button', { textContent: 'Começar', onclick: () => ctx.pede({ tipo: 'comecar' }) })
    const sair = el('button', { onclick: () => ctx.sai() })
    raiz.append(
      el('h1', { textContent: 'Quem joga?' }),
      el('p', { textContent: ctx.jogo.dono ? 'Escolha um. Se dividir este PC, escolha até 4.' : 'Escolha um. Quem começa é o dono da sala.' }),
      el('div', { className: 'elenco', onmouseleave: olha(null) }, ...botoes.map(({ b }) => b)),
      el('div', { className: 'botoes' }, ...(ctx.jogo.dono ? [comecar] : []), sair),
      mesa,
      chamada,
    )
    let convidado = ''
    const atualiza = () => {
      const { pessoas, eu, aberta } = ctx.sala
      for (const { id, b, marca } of botoes) {
        const quem = pessoas.find((p) => p.pegou.includes(id))
        const olhando = pessoas.filter((p) => p.olhando === id && p.id !== eu && p !== quem)
        b.ariaPressed = String(quem?.id === eu)
        b.disabled = !!quem && quem.id !== eu
        marca.textContent = quem && aberta ? quem.apelido : olhando.map((p) => `${p.apelido}?`).join(' ')
      }
      const pegos = pessoas.reduce((n, p) => n + p.pegou.length, 0)
      sair.textContent = aberta ? 'Sair da sala' : 'Voltar'
      comecar.disabled = pegos < 2 || pessoas.some((p) => !p.pegou.length)
      mesa.replaceChildren(...(aberta ? [gente(ctx)] : [el('p', { textContent: `${pegos} na mesa` })]))
      // só refaz se mudou: o link demora, e a pessoa pode estar com o convite fechado
      if (JSON.stringify(aberta) !== convidado) chamada.replaceChildren(...convite(ctx))
      convidado = JSON.stringify(aberta)
    }
    atualiza()
    return { atualiza }
  },
}
