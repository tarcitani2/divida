import { el } from '../../nucleo/elementos.ts'
import type { Tela } from '../../nucleo/tela.ts'

export const tela: Tela = {
  id: 'escolha',
  monta(raiz, ctx) {
    const botoes = ctx.jogo.personagens.map(({ id, nome }) => {
      const b = el('button', {
        textContent: nome,
        className: `personagem cor-${id}`,
        onclick: () => ctx.pede({ tipo: b.ariaPressed === 'true' ? 'soltar' : 'pegar', personagem: id }),
      })
      return { id, b }
    })
    const quantos = el('p')
    const comecar = el('button', { textContent: 'Começar', onclick: () => ctx.pede({ tipo: 'comecar' }) })
    const voltar = el('button', {
      textContent: 'Voltar',
      onclick() {
        for (const e of ctx.sala.escolhas) if (e.minha) ctx.pede({ tipo: 'soltar', personagem: e.personagem })
        ctx.navega('titulo')
      },
    })
    raiz.append(
      el('h1', { textContent: 'Quem joga?' }),
      el('p', { textContent: 'Até 4 nesta tela. Para mais gente, abra outra janela.' }),
      el('div', { className: 'elenco' }, ...botoes.map(({ b }) => b)),
      quantos,
      el('div', { className: 'botoes' }, comecar, voltar),
    )
    const atualiza = () => {
      const { escolhas } = ctx.sala
      for (const { id, b } of botoes) {
        const e = escolhas.find((x) => x.personagem === id)
        b.ariaPressed = String(!!e?.minha)
        b.disabled = !!e && !e.minha
      }
      quantos.textContent = `${escolhas.length} na mesa`
      comecar.disabled = escolhas.length < 2
    }
    atualiza()
    return {
      atualiza: () => (ctx.sala.acontecimentos.some((a) => a.tipo === 'ordem') ? ctx.navega('partida') : atualiza()),
    }
  },
}
