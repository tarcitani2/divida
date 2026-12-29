import { el } from '../nucleo/elementos.ts'
import type { Contexto } from '../nucleo/tela.ts'
import { reais } from '../nucleo/texto.ts'

/** Todos na ordem da vez, com dinheiro e dívida, e o voto de quem joga nesta tela. */
export function placar(ctx: Contexto) {
  const p = ctx.sala.partida!
  const linhas = p.jogadores.map((j) => {
    const lugar = ctx.sala.aberta ? ctx.sala.lugares.find((l) => l.jogador === j.id) : undefined
    const situacao = [lugar && !lugar.conectado ? 'Caiu' : '', j.chegou ? 'Chegou' : j.id === p.vez ? 'É a vez' : ''].filter(Boolean).join(', ')
    const votou = p.votacao?.includes(j.id) ?? false
    const voto = !p.votacao
      ? ''
      : ctx.sala.meus.includes(j.id)
        ? el(
            'label',
            {},
            el('input', {
              type: 'checkbox',
              checked: votou,
              onchange: () => ctx.pede({ tipo: 'jogar', turno: p.turno, acao: { tipo: 'votar', jogador: j.id, encerrar: !votou } }),
            }),
            ' Encerrar',
          )
        : votou ? 'Quer encerrar' : ''
    return el(
      'tr',
      { className: j.id === p.vez ? 'vez' : '' },
      el('th', { scope: 'row' }, el('span', { className: `peao cor-${j.id}` }), ` ${ctx.nome(j.id)}${lugar ? `, ${lugar.apelido}` : ''}`),
      el('td', { textContent: j.totais ? reais(j.totais.dinheiro) : 'R$ ???' }),
      el('td', { textContent: j.totais ? reais(j.totais.divida) : 'R$ ???' }),
      el('td', { textContent: situacao }),
      ...(p.votacao ? [el('td', {}, voto)] : []),
    )
  })
  const titulos = ['Jogador', 'Dinheiro', 'Dívida', 'Situação', ...(p.votacao ? ['Votação'] : [])]
  return el(
    'table',
    { className: 'placar' },
    el('thead', {}, el('tr', {}, ...titulos.map((t) => el('th', { scope: 'col', textContent: t })))),
    el('tbody', {}, ...linhas),
  )
}
